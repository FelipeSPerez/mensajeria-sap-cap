import crypto from "crypto";
import { getCosmosDB } from "../config/connectToCosmosDB.js";

// Implementación de la capa de datos sobre Azure Cosmos DB (API NoSQL). Misma interfaz que mongo.js.
// Todos los valores van como parámetros; las listas usan ARRAY_CONTAINS.

const container = (name) => {
  const cosmos = getCosmosDB();
  if (!cosmos) throw new Error("Cosmos DB no está configurado");
  return cosmos.database.container(name);
};

const toQuery = (where) => {
  const parameters = [];
  const conditions = Object.entries(where).map(([field, value], i) => {
    parameters.push({ name: `@p${i}`, value });
    return Array.isArray(value) ? `ARRAY_CONTAINS(@p${i}, c.${field})` : `c.${field} = @p${i}`;
  });
  const whereClause = conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "";
  return { query: `SELECT * FROM c${whereClause}`, parameters };
};

const query = async (name, where) => (await container(name).items.query(toQuery(where)).fetchAll()).resources;

// Quita los metadatos de Cosmos para que el documento tenga la misma forma que en Mongo
const clean = ({ id, _rid, _self, _etag, _attachments, _ts, ...doc }) => doc;

export const find = async (name, where = {}) => (await query(name, where)).map(clean);

export const findOne = async (name, where) => (await find(name, where))[0] ?? null;

export const insert = async (name, doc) => {
  await container(name).items.create({ id: crypto.randomUUID(), ...doc });
  return doc;
};

export const insertMany = (name, docs) => Promise.all(docs.map((doc) => insert(name, doc)));

export const update = async (name, where, changes) => {
  const docs = await query(name, where);
  await Promise.all(docs.map((doc) => container(name).items.upsert({ ...doc, ...changes })));
  return docs.length;
};
