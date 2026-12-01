import { config } from "@dotenvx/dotenvx";
config();

export const HOST = process.env.HOST || "NOT FOUND";
export const PORT = process.env.PORT || "NOT FOUND";
export const DB_CONNECTION_STRING =
  process.env.DB_CONNECTION_STRING || "NOT FOUND";
export const DB_NAME = process.env.DB_NAME || "NOT FOUND";
// Microservicios de otros equipos
export const USERS_API_URL = process.env.USERS_API_URL || "NOT FOUND";
export const ERRORS_API_URL = process.env.ERRORS_API_URL || "";
export const JWT_SECRET = process.env.JWT_SECRET;
