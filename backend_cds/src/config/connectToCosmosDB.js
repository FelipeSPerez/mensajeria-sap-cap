import { CosmosClient } from "@azure/cosmos";

let cosmos = null;

export const connectToCosmos = async () => {
  console.log("🟦 [Cosmos] Iniciando conexión...");

  try {
    if (cosmos) {
      console.log("🟦 [Cosmos] Ya existía conexión previa.");
      return cosmos;
    }

    console.log("🟦 [Cosmos] Leyendo variables de entorno...");
    console.log("COSMOSDB_ENDPOINT:", process.env.COSMOSDB_ENDPOINT);
    console.log("COSMOSDB_DATABASE:", process.env.COSMOSDB_DATABASE);

    const endpoint = process.env.COSMOSDB_ENDPOINT;
    const key = process.env.COSMOSDB_KEY;
    const databaseName = process.env.COSMOSDB_DATABASE;

    if (!endpoint || !key || !databaseName) {
      console.error("❌ [Cosmos] Faltan variables para conectar.");
      return null;
    }

    console.log("🟦 [Cosmos] Creando cliente...");
    const client = new CosmosClient({ endpoint, key });

    console.log("🟦 [Cosmos] Accediendo a la base...");
    const database = client.database(databaseName);

    console.log("🟩 [Cosmos] Conexión establecida correctamente.");
    cosmos = { client, database };
    return cosmos;

  } catch (error) {
    console.error("❌ [Cosmos] Error al conectar:", error.message);
    return null;
  }
};

export const getCosmosDB = () => cosmos;
