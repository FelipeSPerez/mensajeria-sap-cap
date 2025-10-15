import { connect } from "mongoose";
import { DB_CONNECTION_STRING, DB_NAME } from "./dotenvXConfig.js";

(async () => {
  try {
    const db = await connect(DB_CONNECTION_STRING, {
      dbName: DB_NAME,
    });
    console.log("Database is connected to: ", db.connection.name);
  } catch (error) {
    console.log("Error: ", error);
    throw error;
  }
})();
