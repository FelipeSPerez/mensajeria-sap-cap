import { CosmosClient } from "@azure/cosmos";

let cosmos = null;

export const connectToCosmos = async () => {

  try {
    if (cosmos) {
      return cosmos;
    }


    const endpoint = process.env.COSMOSDB_ENDPOINT;
    const key = process.env.COSMOSDB_KEY;
    const databaseName = process.env.COSMOSDB_DATABASE;

    if (!endpoint || !key || !databaseName) {
      console.error("❌ [Cosmos] Faltan variables para conectar.");
      return null;
    }

    const client = new CosmosClient({ endpoint, key });

    const database = client.database(databaseName);

    console.log("Cosmos DB conectado:", databaseName);
    cosmos = { client, database };
    return cosmos;

  } catch (error) {
    console.error("❌ [Cosmos] Error al conectar:", error.message);
    return null;
  }
};

export const getCosmosDB = () => cosmos;
