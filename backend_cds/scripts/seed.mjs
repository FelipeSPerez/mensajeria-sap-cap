// Carga datos de prueba en MongoDB y, si está configurado, en Cosmos DB.
// Usa la misma capa de datos que la app. No hace nada si la base ya tiene canales.
// Uso: npm run seed   (los USERID coinciden con dev/servicios-externos/usuarios.json)
import "@dotenvx/dotenvx/config";
import mongoose from "mongoose";
import { CosmosClient } from "@azure/cosmos";
import { connectToCosmos } from "../src/config/connectToCosmosDB.js";
import { getStore, newId } from "../src/db/index.js";

const COLLECTIONS = ["ZTCHANNELS", "ZTCHANNELS_USERS", "ZTMESSAGES", "ZTMESSAGES_USERS", "ZTMESSAGES_STATUS"];
const ALL_USERS = ["U001", "U002", "U003", "U004"];
const today = new Date().toISOString().split("T")[0];
const audit = (user, time) => ({
  REGUSER: user, REGDATE: today, REGTIME: time, MODUSER: null, MODDATE: null, MODTIME: null, ACTIVED: true, DELETED: false,
});

const channels = [
  { name: "General", description: "Avisos para todo el equipo", creator: "U001", members: ALL_USERS, messages: [
    ["U001", "09:00", "Buenos días, equipo. Hoy revisamos el avance del sprint."],
    ["U002", "09:05", "¡Buenos días! Ya subí los cambios del login."],
    ["U003", "09:12", "Yo sigo con las notificaciones en tiempo real."],
  ] },
  { name: "Desarrollo", description: "Dudas técnicas y revisiones", creator: "U002", members: ["U001", "U002", "U003"], messages: [
    ["U002", "10:00", "¿Alguien revisa mi PR del socket?"],
    ["U003", "10:20", "Yo lo reviso después de comer."],
  ] },
  { name: "Soporte", description: "Incidencias de clientes", creator: "U004", members: ["U002", "U004"], messages: [
    ["U004", "11:00", "Un cliente reporta que no le llegan las notificaciones."],
    ["U002", "11:15", "Lo reviso, puede ser el permiso del navegador."],
  ] },
];

const buildMessage = (channelId, author, time, text, recipients) => {
  const MSGID = newId();
  const status = (userId, STATUSID) => ({ MSGID, USERID: userId, REGUSER: author, STATUSID, REGDATE: today, REGTIME: time });
  return {
    message: { MSGID, CHANNELID: channelId, LONGCONTENT: text, ...audit(author, time) },
    relations: recipients.map((userId) => ({ MSGID, USERID: userId, ACTIVED: true, DELETED: false })),
    statuses: [...recipients.map((userId) => status(userId, "SENT")), ...(recipients.includes(author) ? [status(author, "READ")] : [])],
  };
};

const seed = async (dbType) => {
  const db = getStore(dbType);
  if ((await db.find("ZTCHANNELS")).length) return console.log(`${dbType}: ya tiene datos, no se modifica`);

  const messages = [buildMessage("SISTEMA", "SISTEMA", "07:30", "Bienvenido al entorno de pruebas de mensajería.", ALL_USERS)];
  for (const channel of channels) {
    const CHANNELID = newId();
    await db.insert("ZTCHANNELS", { CHANNELID, CHANNELNAME: channel.name, DESCRIPTION: channel.description, ...audit(channel.creator, "08:00") });
    await db.insertMany("ZTCHANNELS_USERS", channel.members.map((USERID) => ({ CHANNELID, USERID, ...audit(channel.creator, "08:00") })));
    for (const [author, time, text] of channel.messages) messages.push(buildMessage(CHANNELID, author, time, text, channel.members));
  }
  await db.insertMany("ZTMESSAGES", messages.map((m) => m.message));
  await db.insertMany("ZTMESSAGES_USERS", messages.flatMap((m) => m.relations));
  await db.insertMany("ZTMESSAGES_STATUS", messages.flatMap((m) => m.statuses));
  console.log(`${dbType}: ${channels.length} canales y ${messages.length} mensajes cargados`);
};

await mongoose.connect(process.env.DB_CONNECTION_STRING, { dbName: process.env.DB_NAME });
await seed("mongo");
await mongoose.disconnect();

if (process.env.COSMOSDB_ENDPOINT) {
  // La app asume que la base y los contenedores existen; en local se crean aquí
  const client = new CosmosClient({ endpoint: process.env.COSMOSDB_ENDPOINT, key: process.env.COSMOSDB_KEY });
  const { database } = await client.databases.createIfNotExists({ id: process.env.COSMOSDB_DATABASE });
  for (const id of COLLECTIONS) await database.containers.createIfNotExists({ id, partitionKey: { paths: ["/id"] } });
  await connectToCosmos();
  await seed("cosmos");
}
