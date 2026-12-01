// Base de datos que eligió el usuario en el frontend. Llega en el header X-DB-Type
// en todas las peticiones; si no viene, se usa MongoDB.
const DB_TYPES = ["mongo", "cosmos"];

export const getDbType = (req) => {
  const dbType = (req.headers?.["x-db-type"] || "mongo").toLowerCase();
  if (!DB_TYPES.includes(dbType)) req.reject(400, `Base de datos no soportada: ${dbType}`);
  return dbType;
};
