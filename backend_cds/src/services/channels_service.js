import { getStore, newId, timestamp } from "../db/index.js";
import { AppError } from "../errors.js";

const ACTIVE = { ACTIVED: true, DELETED: false };

const findActiveChannel = async (db, channelId) => {
  const channel = await db.findOne("ZTCHANNELS", { CHANNELID: channelId, ...ACTIVE });
  if (!channel) throw new AppError(404, "Canal no encontrado");
  return channel;
};

const userChannelIds = async (db, userId) =>
  (await db.find("ZTCHANNELS_USERS", { USERID: userId, ...ACTIVE })).map((relation) => relation.CHANNELID);

export const getUserChannels = async (userId, dbType) => {
  const db = getStore(dbType);
  const channelIds = await userChannelIds(db, userId);
  return db.find("ZTCHANNELS", { CHANNELID: channelIds, ...ACTIVE });
};

// Canales del usuario con su último mensaje, mensajes sin leer y número de miembros
export const getChannelsSummary = async (userId, dbType) => {
  const db = getStore(dbType);
  const channelIds = await userChannelIds(db, userId);
  const [channels, messages, members] = await Promise.all([
    db.find("ZTCHANNELS", { CHANNELID: channelIds, ...ACTIVE }),
    db.find("ZTMESSAGES", { CHANNELID: channelIds, DELETED: false }),
    db.find("ZTCHANNELS_USERS", { CHANNELID: channelIds, ...ACTIVE }),
  ]);
  const read = await db.find("ZTMESSAGES_STATUS", {
    MSGID: messages.map((message) => message.MSGID),
    USERID: userId,
    STATUSID: "READ",
  });
  const readIds = new Set(read.map((status) => status.MSGID));
  const byDate = (a, b) => `${b.REGDATE}T${b.REGTIME}`.localeCompare(`${a.REGDATE}T${a.REGTIME}`);

  return channels.map((channel) => {
    const channelMessages = messages.filter((message) => message.CHANNELID === channel.CHANNELID).sort(byDate);
    const last = channelMessages[0];
    return {
      ...channel,
      lastMessage: last
        ? { LONGCONTENT: last.LONGCONTENT, REGDATE: last.REGDATE, REGTIME: last.REGTIME, REGUSER: last.REGUSER }
        : null,
      unreadCount: channelMessages.filter((message) => !readIds.has(message.MSGID)).length,
      memberCount: members.filter((member) => member.CHANNELID === channel.CHANNELID).length,
    };
  });
};

export const createChannel = async ({ CHANNELNAME, DESCRIPTION, REGUSER }, dbType) => {
  const db = getStore(dbType);
  const { date, time } = timestamp();
  const channel = {
    CHANNELID: newId(),
    CHANNELNAME,
    DESCRIPTION: DESCRIPTION || "",
    REGUSER,
    REGDATE: date,
    REGTIME: time,
    MODUSER: null,
    MODDATE: null,
    MODTIME: null,
    ...ACTIVE,
  };
  await db.insert("ZTCHANNELS", channel);
  return channel;
};

export const updateChannel = async (channelId, { CHANNELNAME, DESCRIPTION }, userId, dbType) => {
  const db = getStore(dbType);
  const channel = await findActiveChannel(db, channelId);

  const { date, time } = timestamp();
  const changes = {
    CHANNELNAME: CHANNELNAME ?? channel.CHANNELNAME,
    DESCRIPTION: DESCRIPTION ?? channel.DESCRIPTION,
    MODUSER: userId,
    MODDATE: date,
    MODTIME: time,
  };
  await db.update("ZTCHANNELS", { CHANNELID: channelId }, changes);
  return { ...channel, ...changes };
};

export const deleteChannel = async (channelId, userId, dbType) => {
  const db = getStore(dbType);
  const channel = await findActiveChannel(db, channelId);
  if (channel.REGUSER !== userId) throw new AppError(403, "Solo el creador del canal puede eliminarlo");

  const { date, time } = timestamp();
  await db.update("ZTCHANNELS", { CHANNELID: channelId }, { ACTIVED: false, DELETED: true, MODUSER: userId, MODDATE: date, MODTIME: time });
  return { CHANNELID: channelId };
};

export const getChannelMembers = async (channelId, dbType) => {
  const members = await getStore(dbType).find("ZTCHANNELS_USERS", { CHANNELID: channelId, ...ACTIVE });
  return members.map(({ CHANNELID, USERID, REGDATE, REGTIME }) => ({ CHANNELID, USERID, REGDATE, REGTIME }));
};

// Agrega al usuario o reactiva su membresía si había salido del canal
export const addMember = async (channelId, userId, addedBy, dbType) => {
  const db = getStore(dbType);
  await findActiveChannel(db, channelId);
  const { date, time } = timestamp();
  const relation = await db.findOne("ZTCHANNELS_USERS", { CHANNELID: channelId, USERID: userId });

  if (relation && !relation.DELETED) throw new AppError(409, "El usuario ya pertenece a este canal");
  if (relation) {
    await db.update("ZTCHANNELS_USERS", { CHANNELID: channelId, USERID: userId }, { ...ACTIVE, MODUSER: addedBy, MODDATE: date, MODTIME: time });
  } else {
    await db.insert("ZTCHANNELS_USERS", {
      CHANNELID: channelId,
      USERID: userId,
      REGUSER: addedBy,
      REGDATE: date,
      REGTIME: time,
      MODUSER: null,
      MODDATE: null,
      MODTIME: null,
      ...ACTIVE,
    });
  }
  return { CHANNELID: channelId, USERID: userId };
};

// Un usuario puede salir del canal; el creador del canal o un jefe pueden sacar a cualquiera
export const removeMember = async (channelId, userId, removedBy, isBoss, dbType) => {
  const db = getStore(dbType);
  const channel = await findActiveChannel(db, channelId);
  if (removedBy !== userId && removedBy !== channel.REGUSER && !isBoss) {
    throw new AppError(403, "Solo el creador del canal o un jefe pueden quitar a otros miembros");
  }

  const { date, time } = timestamp();
  const updated = await db.update(
    "ZTCHANNELS_USERS",
    { CHANNELID: channelId, USERID: userId, ...ACTIVE },
    { ACTIVED: false, DELETED: true, MODUSER: removedBy, MODDATE: date, MODTIME: time }
  );
  if (!updated) throw new AppError(404, "El usuario no pertenece a este canal");
  return { CHANNELID: channelId, USERID: userId };
};
