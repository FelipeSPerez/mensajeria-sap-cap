import mongoose from "mongoose";

// Implementación de la capa de datos sobre MongoDB. Misma interfaz que cosmos.js.
// `where` es { CAMPO: valor } o { CAMPO: [valores] } para "uno de estos".

const collection = (name) => mongoose.connection.collection(name);

const toFilter = (where) =>
  Object.fromEntries(Object.entries(where).map(([field, value]) => [field, Array.isArray(value) ? { $in: value } : value]));

export const find = (name, where = {}) => collection(name).find(toFilter(where), { projection: { _id: 0 } }).toArray();

export const findOne = (name, where) => collection(name).findOne(toFilter(where), { projection: { _id: 0 } });

export const insert = async (name, doc) => {
  await collection(name).insertOne({ ...doc });
  return doc;
};

export const insertMany = async (name, docs) => {
  if (docs.length) await collection(name).insertMany(docs.map((doc) => ({ ...doc })));
  return docs;
};

export const update = async (name, where, changes) => {
  const { modifiedCount } = await collection(name).updateMany(toFilter(where), { $set: changes });
  return modifiedCount;
};
