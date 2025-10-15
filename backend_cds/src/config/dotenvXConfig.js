import { config } from "@dotenvx/dotenvx";
config();

export const HOST = process.env.HOST || "NOT FOUND";
export const PORT = process.env.PORT || "NOT FOUND";
export const DB_CONNECTION_STRING =
  process.env.DB_CONNECTION_STRING || "NOT FOUND";
export const DB_NAME = process.env.DB_NAME || "NOT FOUND";
