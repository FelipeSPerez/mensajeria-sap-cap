import { getStore, newId, timestamp } from "../db/index.js";
import { AppError } from "../errors.js";
import { socketManager } from "../socket/socketManager.js";

// Canal virtual donde viven las notificaciones del sistema
const SYSTEM_CHANNEL = "SISTEMA";
const ACTIVE = { ACTIVED: true, DELETED: false };

const byDateAsc = (a, b) => `${a.REGDATE}T${a.REGTIME}`.localeCompare(`${b.REGDATE}T${b.REGTIME}`);

const findMessage = async (db, msgId) => {
  const message = await db.findOne("ZTMESSAGES", { MSGID: msgId });
  if (!message) throw new AppError(404, "Mensaje no encontrado");
  return message;
};

const status = (msgId, userId, author, statusId, { date, time }) => ({
  MSGID: msgId,
  USERID: userId,
  REGUSER: author,
  STATUSID: statusId,
  REGDATE: date,
  REGTIME: time,
});

// Guarda el mensaje y, para cada destinatario, su relación y su estado SENT.
// El autor además queda con el mensaje como leído.
const saveMessage = async (db, { CHANNELID, LONGCONTENT, REGUSER, LINK }, recipients) => {
  const now = timestamp();
  const message = {
    MSGID: newId(),
    CHANNELID,
    LONGCONTENT,
    REGUSER,
    REGDATE: now.date,
    REGTIME: now.time,
    ...(LINK ? { LINK } : {}),
    ...ACTIVE,
  };
  await db.insert("ZTMESSAGES", message);
  await Promise.all([
    db.insertMany("ZTMESSAGES_USERS", recipients.map((userId) => ({ MSGID: message.MSGID, USERID: userId, ...ACTIVE }))),
    db.insertMany("ZTMESSAGES_STATUS", [
      ...recipients.map((userId) => status(message.MSGID, userId, REGUSER, "SENT", now)),
      ...(recipients.includes(REGUSER) ? [status(message.MSGID, REGUSER, REGUSER, "READ", now)] : []),
    ]),
  ]);
  return message;
};

const channelMemberIds = async (db, channelId) =>
  (await db.find("ZTCHANNELS_USERS", { CHANNELID: channelId, ...ACTIVE })).map((member) => member.USERID);

export const getAllMessages = (dbType) => getStore(dbType).find("ZTMESSAGES");

// Incluye los borrados: el frontend los muestra como "mensaje eliminado"
export const getChannelMessages = async (channelId, dbType) =>
  (await getStore(dbType).find("ZTMESSAGES", { CHANNELID: channelId })).sort(byDateAsc);

// Avisa en vivo a los demás miembros del canal; quien hizo el cambio ya lo tiene en pantalla
const broadcast = (memberIds, author, event, payload) =>
  memberIds.filter((userId) => userId !== author).forEach((userId) => socketManager.sendToUser(userId, event, payload));

export const createMessage = async (data, dbType) => {
  const db = getStore(dbType);
  const members = await channelMemberIds(db, data.CHANNELID);
  const message = await saveMessage(db, data, members);
  broadcast(members, message.REGUSER, "message", {
    longcontent: message.LONGCONTENT,
    chatId: message.CHANNELID,
    userId: message.REGUSER,
    msgId: message.MSGID,
    time: message.REGTIME,
    date: message.REGDATE,
  });
  return message;
};

export const updateMessage = async (msgId, content, userId, dbType) => {
  const db = getStore(dbType);
  const message = await findMessage(db, msgId);
  if (message.REGUSER !== userId) throw new AppError(403, "Solo el autor puede editar el mensaje");

  const { date, time } = timestamp();
  const changes = { LONGCONTENT: content, MODUSER: userId, MODDATE: date, MODTIME: time };
  await db.update("ZTMESSAGES", { MSGID: msgId }, changes);
  broadcast(await channelMemberIds(db, message.CHANNELID), userId, "editmessage", {
    longcontent: content,
    messageId: msgId,
    chatId: message.CHANNELID,
    userId,
  });
  return { ...message, ...changes };
};

export const deleteMessage = async (msgId, userId, dbType) => {
  const db = getStore(dbType);
  const message = await findMessage(db, msgId);
  if (message.REGUSER !== userId) throw new AppError(403, "Solo el autor puede eliminar el mensaje");

  const { date, time } = timestamp();
  await db.update("ZTMESSAGES", { MSGID: msgId }, { DELETED: true, MODUSER: userId, MODDATE: date, MODTIME: time });
  broadcast(await channelMemberIds(db, message.CHANNELID), userId, "deletemessage", { msgId, chatId: message.CHANNELID });
  return { MSGID: msgId };
};

// receipts: [{ MSGID, USERID }]. Solo crea el estado READ que todavía no existe.
export const markAsRead = async (receipts, dbType) => {
  const db = getStore(dbType);
  const msgIds = [...new Set(receipts.map((receipt) => receipt.MSGID))];
  const [messages, alreadyRead] = await Promise.all([
    db.find("ZTMESSAGES", { MSGID: msgIds }),
    db.find("ZTMESSAGES_STATUS", { MSGID: msgIds, STATUSID: "READ" }),
  ]);
  const authorOf = new Map(messages.map((message) => [message.MSGID, message.REGUSER]));
  const readKeys = new Set(alreadyRead.map((read) => `${read.MSGID}|${read.USERID}`));
  const now = timestamp();

  const pending = receipts.filter((r) => authorOf.has(r.MSGID) && !readKeys.has(`${r.MSGID}|${r.USERID}`));
  await db.insertMany("ZTMESSAGES_STATUS", pending.map((r) => status(r.MSGID, r.USERID, authorOf.get(r.MSGID), "READ", now)));
  return { count: pending.length };
};

// Quién ha leído el mensaje
export const getReadReceipts = async (msgId, dbType) => {
  const reads = await getStore(dbType).find("ZTMESSAGES_STATUS", { MSGID: msgId, STATUSID: "READ" });
  return reads.map(({ MSGID, USERID, STATUSID, REGDATE, REGTIME }) => ({ MSGID, USERID, STATUSID, REGDATE, REGTIME }));
};

const systemMessagesOf = async (db, userId) => {
  const relations = await db.find("ZTMESSAGES_USERS", { USERID: userId, ...ACTIVE });
  const messages = await db.find("ZTMESSAGES", { MSGID: relations.map((relation) => relation.MSGID), CHANNELID: SYSTEM_CHANNEL });
  return messages.sort(byDateAsc);
};

export const getSystemNotifications = async (userId, dbType) => {
  const db = getStore(dbType);
  const notificaciones = await systemMessagesOf(db, userId);
  const read = await db.find("ZTMESSAGES_STATUS", { MSGID: notificaciones.map((n) => n.MSGID), USERID: userId, STATUSID: "READ" });
  return {
    notificaciones,
    sinLeer: notificaciones.length - new Set(read.map((r) => r.MSGID)).size,
    ultimoMensaje: notificaciones.at(-1) ?? null,
  };
};

export const markSystemNotificationsRead = async (userId, dbType) => {
  const notificaciones = await systemMessagesOf(getStore(dbType), userId);
  return markAsRead(notificaciones.map((n) => ({ MSGID: n.MSGID, USERID: userId })), dbType);
};

const notify = (userIds, message) => {
  const payload = {
    longcontent: message.LONGCONTENT,
    chatId: message.CHANNELID,
    userId: message.REGUSER,
    msgId: message.MSGID,
    time: message.REGTIME,
    date: message.REGDATE,
    LINK: message.LINK,
  };
  userIds.forEach((userId) => socketManager.sendToUser(userId, "nueva_notificacion_sistema", payload));
};

// Notificación del sistema (la usan otros microservicios). A los usuarios de RECEIPTS
// les llega en su bandeja de sistema; en cada canal de CHANNELS se publica como mensaje
// y además llega a la bandeja de sistema de cada miembro.
export const sendSystemNotification = async ({ RECEIPTS = [], CHANNELS = [], CONTENT, LINK }, dbType) => {
  const db = getStore(dbType);
  const content = { LONGCONTENT: CONTENT, REGUSER: SYSTEM_CHANNEL, LINK };

  if (RECEIPTS.length) {
    notify(RECEIPTS, await saveMessage(db, { ...content, CHANNELID: SYSTEM_CHANNEL }, RECEIPTS));
  }
  await Promise.all(
    CHANNELS.map(async (channelId) => {
      const members = await channelMemberIds(db, channelId);
      const [inChannel, inInbox] = await Promise.all([
        saveMessage(db, { ...content, CHANNELID: channelId }, members),
        saveMessage(db, { ...content, CHANNELID: SYSTEM_CHANNEL }, members),
      ]);
      notify(members, inChannel);
      notify(members, inInbox);
    })
  );
  return { receipts: RECEIPTS.length, channels: CHANNELS.length };
};
