import crypto from "crypto";
import * as mongo from "./mongo.js";
import * as cosmos from "./cosmos.js";

// Capa de datos: los services llaman a getStore(dbType) y no saben qué base hay detrás.
export const getStore = (dbType) => (dbType === "cosmos" ? cosmos : mongo);

export const newId = () => crypto.randomUUID();

// Fecha (YYYY-MM-DD) y hora (HH:MM) locales para los campos de auditoría
export const timestamp = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
  };
};
