// Prueba de humo de la API contra el entorno de dev/compose.yaml (Mongo con datos de prueba
// y servicio de usuarios simulado). Recorre el flujo que usa el frontend y falla al primer error.
// Uso: node scripts/smoke-test.mjs   (con el backend corriendo)
import assert from "node:assert/strict";

const API = process.env.API_URL || "http://localhost:3020/api/v1";
const DBTYPE = process.env.DBTYPE || "mongo";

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

step("agregar miembro", async () => {
  await call("channel-members/addUserToChannel", { CHANNELID: channelId, USERID: "U003", REGUSER: "U002" });
  const members = await call("channel-members/getChannelMembers", { CHANNELID: channelId });
  assert.ok(members.some((m) => m.USERID === "U003"));
});

step("enviar mensaje", async () => {
  const message = await call("messages/createMessage", {
    ZTMESSAGE: { CHANNELID: channelId, LONGCONTENT: "hola", REGUSER: "U002" },
  });
  msgId = message.MSGID;
  assert.ok(msgId);
});

step("leer mensajes del canal", async () => {
  const messages = await call("messages/getMessagesByChannel", { CHANNELID: channelId });
  assert.ok(messages.some((m) => m.MSGID === msgId));
});

step("editar mensaje", async () => {
  await call("messages/updateMessage", { MSGID: msgId, LONGCONTENT: "hola editado", USERID: "U002" });
  const messages = await call("messages/getMessagesByChannel", { CHANNELID: channelId });
  assert.equal(messages.find((m) => m.MSGID === msgId).LONGCONTENT, "hola editado");
});

step("marcar leído y no leídos", async () => {
  await call("messages/markMessagesRead", { READ_RECEIPTS: [{ MSGID: msgId, USERID: "U003" }] });
  await call("messages/getUnreadCountByChannel", { USERID: "U003", CHANNELID: channelId });
});

step("vistos del mensaje", async () => {
  await call("messages/getAllView", { MSGID: msgId });
});

step("notificación del sistema", async () => {
  await call("messages/sendNotificacionSistema", { RECEIPTS: ["U003"], CHANNELS: [], CONTENT: "aviso", LINK: "/" });
  const notices = await call("messages/getMensajesSistema", { USERID: "U003" });
  assert.ok(notices.notificaciones.length >= 1);
  await call("messages/markMensajesSistemaRead", { USERID: "U003" });
});

step("resumen de canales", async () => {
  await call("channels/getChannelsSummary", { USERID: "U001" });
});

step("borrar mensaje", async () => {
  await call("messages/deleteMessage", { MSGID: msgId, USERID: "U002" });
});

step("quitar miembro y borrar canal", async () => {
  await call("channel-members/removeUserFromChannel", { CHANNELID: channelId, USERID: "U003", MODUSER: "U002" });
  await call("channels/deleteChannel", { CHANNELID: channelId, USERID: "U002" });
});

let failed = 0;
for (const { name, fn } of steps) {
  try {
    await fn();
    console.log(`ok   ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL ${name}\n     ${error.message.split("\n")[0]}`);
  }
}
console.log(`\n${steps.length - failed}/${steps.length} pasos correctos`);
process.exit(failed ? 1 : 0);
