// Prueba de humo de la API contra el entorno de dev/compose.yaml con los datos de `npm run seed`.
// Recorre el flujo que usa el frontend, en MongoDB y en Cosmos DB.
// Uso: npm run smoke-test   (con el backend corriendo). DBTYPE=mongo o cosmos para probar solo una.
import assert from "node:assert/strict";
import { io } from "socket.io-client";

const API = process.env.API_URL || "http://localhost:3020/api/v1";
const SOCKET_URL = process.env.SOCKET_URL || "http://localhost:3001";
const DB_TYPES = process.env.DBTYPE ? [process.env.DBTYPE] : ["mongo", "cosmos"];
let DBTYPE;

const call = async (path, body = {}) => {
  const response = await fetch(`${API}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-DB-Type": DBTYPE },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  assert.ok(response.ok, `${path} -> ${response.status} ${text}`);
  const { value } = JSON.parse(text);
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value; // algunas acciones responden texto plano
  }
};

const steps = [];
const step = (name, fn) => steps.push({ name, fn });

let channelId;
let msgId;

step("login", async () => {
  const { success, user } = await call("auth/login", { email: "bruno@example.com", alias: "bruno" });
  assert.ok(success);
  assert.equal(user.userid, "U002");
});

step("usuarios del servicio externo", async () => {
  const users = await call("external-users/getAllUsers", { LOGGEDUSER: "U002" });
  assert.ok(users.length >= 4);
});

step("canales de U002", async () => {
  const channels = await call("channels/getAllChannels", { USERID: "U002" });
  assert.ok(channels.some((c) => c.CHANNELNAME === "General"));
});

step("crear canal", async () => {
  const channel = await call("channels/createChannel", {
    ZTCHANNEL: { CHANNELNAME: `Prueba ${Date.now()}`, DESCRIPTION: "smoke test", REGUSER: "U002" },
  });
  channelId = channel.CHANNELID;
  assert.ok(channelId);
});

step("agregar miembros (el frontend agrega también al creador)", async () => {
  for (const userId of ["U002", "U003"]) {
    await call("channel-members/addUserToChannel", { CHANNELID: channelId, USERID: userId, REGUSER: "U002" });
  }
  const members = await call("channel-members/getChannelMembers", { CHANNELID: channelId });
  assert.ok(members.some((m) => m.USERID === "U003"));
});

// Conecta a U003 por socket y espera los eventos que debe recibir en vivo
const received = [];
let socket;
const waitFor = async (event) => {
  for (let i = 0; i < 30 && !received.includes(event); i++) await new Promise((r) => setTimeout(r, 100));
  assert.ok(received.includes(event), `U003 no recibió "${event}"`);
};

step("conectar a U003 por socket", async () => {
  received.length = 0;
  socket = io(SOCKET_URL, { auth: { token: { userid: "U003" } }, transports: ["websocket"] });
  ["message", "editmessage", "deletemessage"].forEach((event) => socket.on(event, () => received.push(event)));
  await new Promise((resolve, reject) => {
    socket.on("connect", resolve);
    socket.on("connect_error", reject);
  });
});

step("enviar mensaje", async () => {
  const message = await call("messages/createMessage", {
    ZTMESSAGE: { CHANNELID: channelId, LONGCONTENT: "hola", REGUSER: "U002" },
  });
  msgId = message.MSGID;
  assert.ok(msgId);
});

step("U003 recibe \"message\" en vivo", () => waitFor("message"));

step("leer mensajes del canal", async () => {
  const messages = await call("messages/getMessagesByChannel", { CHANNELID: channelId });
  assert.ok(messages.some((m) => m.MSGID === msgId));
});

step("editar mensaje", async () => {
  await call("messages/updateMessage", { MSGID: msgId, LONGCONTENT: "hola editado", USERID: "U002" });
  const messages = await call("messages/getMessagesByChannel", { CHANNELID: channelId });
  assert.equal(messages.find((m) => m.MSGID === msgId).LONGCONTENT, "hola editado");
});

step("U003 recibe \"editmessage\" en vivo", () => waitFor("editmessage"));

step("marcar leído y vistos", async () => {
  await call("messages/markMessagesRead", { READ_RECEIPTS: [{ MSGID: msgId, USERID: "U003" }] });
  const reads = await call("messages/getAllView", { MSGID: msgId });
  assert.deepEqual(reads.map((r) => r.USERID).sort(), ["U002", "U003"]);
});

step("notificación del sistema", async () => {
  await call("messages/sendNotificacionSistema", { RECEIPTS: ["U003"], CHANNELS: [], CONTENT: "aviso", LINK: "/" });
  const notices = await call("messages/getMensajesSistema", { USERID: "U003" });
  assert.ok(notices.notificaciones.length >= 1);
  await call("messages/markMensajesSistemaRead", { USERID: "U003" });
});

step("resumen de canales", async () => {
  const summary = await call("channels/getChannelsSummary", { USERID: "U001" });
  const general = summary.find((c) => c.CHANNELNAME === "General");
  assert.equal(general.memberCount, 4);
  assert.ok(general.lastMessage);
});

step("permisos: solo el autor edita su mensaje", async () => {
  const response = await fetch(`${API}/messages/updateMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-DB-Type": DBTYPE },
    body: JSON.stringify({ MSGID: msgId, LONGCONTENT: "intruso", USERID: "U003" }),
  });
  assert.equal(response.status, 403);
});

step("borrar mensaje", async () => {
  await call("messages/deleteMessage", { MSGID: msgId, USERID: "U002" });
  const messages = await call("messages/getMessagesByChannel", { CHANNELID: channelId });
  assert.equal(messages.find((m) => m.MSGID === msgId).DELETED, true);
});

step("U003 recibe \"deletemessage\" en vivo", async () => {
  await waitFor("deletemessage");
  socket.close();
});

step("quitar miembro y borrar canal", async () => {
  await call("channel-members/removeUserFromChannel", { CHANNELID: channelId, USERID: "U003", MODUSER: "U002" });
  await call("channels/deleteChannel", { CHANNELID: channelId, USERID: "U002" });
});

let failed = 0;
for (DBTYPE of DB_TYPES) {
  console.log(`\n== ${DBTYPE}`);
  for (const { name, fn } of steps) {
    try {
      await fn();
      console.log(`ok   ${name}`);
    } catch (error) {
      failed++;
      console.log(`FAIL ${name}\n     ${error.message.split("\n")[0]}`);
    }
  }
}
const total = steps.length * DB_TYPES.length;
console.log(`\n${total - failed}/${total} pasos correctos`);
process.exit(failed ? 1 : 0);
