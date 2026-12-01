// Prueba de humo de la API contra el entorno de dev/compose.yaml con los datos de `npm run seed`.
// Recorre el flujo que usa el frontend, en MongoDB y en Cosmos DB, con sesiones de dos usuarios.
// Uso: npm run smoke-test   (con el backend corriendo). DBTYPE=mongo o cosmos para probar solo una.
import assert from "node:assert/strict";
import { io } from "socket.io-client";

const API = process.env.API_URL || "http://localhost:3020/api/v1";
const SOCKET_URL = process.env.SOCKET_URL || "http://localhost:3001";
const DB_TYPES = process.env.DBTYPE ? [process.env.DBTYPE] : ["mongo", "cosmos"];
let DBTYPE;

// Tokens por usuario, se llenan en el paso de login
const tokens = {};

const request = (path, body, token) =>
  fetch(`${API}/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-DB-Type": DBTYPE,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

// Llama como `as` (U002 por defecto) y devuelve la respuesta ya desenvuelta
const call = async (path, body = {}, as = "U002") => {
  const response = await request(path, body, tokens[as]);
  const text = await response.text();
  assert.ok(response.ok, `${path} -> ${response.status} ${text}`);
  const { value } = JSON.parse(text);
  return typeof value === "string" ? JSON.parse(value) : value;
};

const login = async (email, alias) => {
  const response = await request("auth/login", { email, alias });
  return { status: response.status, body: response.ok ? JSON.parse((await response.json()).value) : null };
};

const steps = [];
const step = (name, fn) => steps.push({ name, fn });

let channelId;
let msgId;

step("login de ana (U001, jefe), bruno (U002) y carla (U003)", async () => {
  const ana = await login("ana@example.com", "ana");
  const bruno = await login("bruno@example.com", "bruno");
  const carla = await login("carla@example.com", "carla");
  assert.equal(bruno.body.user.userid, "U002");
  tokens.U001 = ana.body.token;
  tokens.U002 = bruno.body.token;
  tokens.U003 = carla.body.token;
});

step("solo un jefe ve todos los mensajes", async () => {
  assert.equal((await request("messages/getAllMessages", {}, tokens.U002)).status, 403);
  assert.ok((await call("messages/getAllMessages", {}, "U001")).length > 0);
});

step("login con alias incorrecto responde 401", async () => {
  assert.equal((await login("bruno@example.com", "otro")).status, 401);
});

// Todas las acciones que requieren sesión (las públicas son auth/login y sendNotificacionSistema)
const PROTECTED = [
  "external-users/getAllUsers", "external-users/getUserById", "external-users/getUsersByIds", "external-users/updateUser",
  "channels/getAllChannels", "channels/getChannelsSummary", "channels/createChannel", "channels/updateChannel", "channels/deleteChannel",
  "channel-members/getChannelMembers", "channel-members/addUserToChannel", "channel-members/removeUserFromChannel",
  "messages/getAllMessages", "messages/getMessagesByChannel", "messages/createMessage", "messages/updateMessage",
  "messages/deleteMessage", "messages/markMessagesRead", "messages/getAllView", "messages/getMensajesSistema",
  "messages/markMensajesSistemaRead",
];

step("sin sesión o con token falso, toda acción protegida responde 401", async () => {
  for (const path of PROTECTED) {
    assert.equal((await request(path, {})).status, 401, `${path} sin token`);
    assert.equal((await request(path, {}, "token.falso.x")).status, 401, `${path} con token falso`);
  }
});

step("usuarios del servicio externo", async () => {
  const users = await call("external-users/getAllUsers");
  assert.ok(users.length >= 4);
});

step("canales de U002", async () => {
  const channels = await call("channels/getAllChannels");
  assert.ok(channels.some((c) => c.CHANNELNAME === "General"));
});

step("crear canal", async () => {
  const channel = await call("channels/createChannel", {
    ZTCHANNEL: { CHANNELNAME: `Prueba ${Date.now()}`, DESCRIPTION: "smoke test" },
  });
  channelId = channel.CHANNELID;
  assert.equal(channel.REGUSER, "U002");
});

step("agregar miembros (el frontend agrega también al creador)", async () => {
  for (const userId of ["U002", "U003", "U004"]) await call("channel-members/addUserToChannel", { CHANNELID: channelId, USERID: userId });
  const members = await call("channel-members/getChannelMembers", { CHANNELID: channelId });
  assert.ok(members.some((m) => m.USERID === "U003"));
});

// U003 se conecta por socket y se registran los eventos que recibe en vivo
const received = [];
let socket;
const waitFor = async (event) => {
  for (let i = 0; i < 30 && !received.includes(event); i++) await new Promise((r) => setTimeout(r, 100));
  assert.ok(received.includes(event), `U003 no recibió "${event}"`);
};

const connectSocket = (token) =>
  new Promise((resolve, reject) => {
    const s = io(SOCKET_URL, { auth: { token }, transports: ["websocket"], reconnection: false });
    s.on("connect", () => resolve(s));
    s.on("connect_error", (error) => {
      s.close();
      reject(error);
    });
  });

step("socket sin token válido es rechazado", async () => {
  await assert.rejects(connectSocket("token.falso.x"));
});

step("conectar a U003 por socket", async () => {
  received.length = 0;
  socket = await connectSocket(tokens.U003);
  ["message", "editmessage", "deletemessage"].forEach((event) => socket.on(event, () => received.push(event)));
});

step("enviar mensaje", async () => {
  const message = await call("messages/createMessage", { ZTMESSAGE: { CHANNELID: channelId, LONGCONTENT: "hola" } });
  msgId = message.MSGID;
  assert.equal(message.REGUSER, "U002");
});

step("U003 recibe \"message\" en vivo", () => waitFor("message"));

step("leer mensajes del canal", async () => {
  const messages = await call("messages/getMessagesByChannel", { CHANNELID: channelId });
  assert.ok(messages.some((m) => m.MSGID === msgId));
});

step("editar mensaje", async () => {
  await call("messages/updateMessage", { MSGID: msgId, LONGCONTENT: "hola editado" });
  const messages = await call("messages/getMessagesByChannel", { CHANNELID: channelId });
  assert.equal(messages.find((m) => m.MSGID === msgId).LONGCONTENT, "hola editado");
});

step("U003 recibe \"editmessage\" en vivo", () => waitFor("editmessage"));

step("U003 marca leído y aparece en vistos", async () => {
  await call("messages/markMessagesRead", { MSGIDS: [msgId] }, "U003");
  const reads = await call("messages/getAllView", { MSGID: msgId });
  assert.deepEqual(reads.map((r) => r.USERID).sort(), ["U002", "U003"]);
});

step("notificación del sistema (pública para otros microservicios)", async () => {
  const response = await request("messages/sendNotificacionSistema", { RECEIPTS: ["U003"], CHANNELS: [], CONTENT: "aviso", LINK: "/" });
  assert.ok(response.ok);
  const notices = await call("messages/getMensajesSistema", {}, "U003");
  assert.ok(notices.notificaciones.length >= 1);
  await call("messages/markMensajesSistemaRead", {}, "U003");
});

step("resumen de canales", async () => {
  const summary = await call("channels/getChannelsSummary");
  const general = summary.find((c) => c.CHANNELNAME === "General");
  assert.equal(general.memberCount, 4);
  assert.ok(general.lastMessage);
});

step("U003 no puede editar ni borrar un mensaje de U002", async () => {
  assert.equal((await request("messages/updateMessage", { MSGID: msgId, LONGCONTENT: "intruso" }, tokens.U003)).status, 403);
  assert.equal((await request("messages/deleteMessage", { MSGID: msgId }, tokens.U003)).status, 403);
});

step("borrar mensaje", async () => {
  await call("messages/deleteMessage", { MSGID: msgId });
  const messages = await call("messages/getMessagesByChannel", { CHANNELID: channelId });
  assert.equal(messages.find((m) => m.MSGID === msgId).DELETED, true);
});

step("U003 recibe \"deletemessage\" en vivo", async () => {
  await waitFor("deletemessage");
  socket.close();
});

step("quitar miembros: un usuario normal no puede, un jefe sí", async () => {
  const body = { CHANNELID: channelId, USERID: "U004" };
  assert.equal((await request("channel-members/removeUserFromChannel", body, tokens.U003)).status, 403);
  await call("channel-members/removeUserFromChannel", body, "U001");
});

step("quitar miembro y borrar canal", async () => {
  await call("channel-members/removeUserFromChannel", { CHANNELID: channelId, USERID: "U003" });
  await call("channels/deleteChannel", { CHANNELID: channelId });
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
