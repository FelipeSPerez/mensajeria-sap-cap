// Datos de prueba. Mongo ejecuta este script solo la primera vez que crea el volumen.
// Los USERID coinciden con dev/servicios-externos/usuarios.json.
db = db.getSiblingDB("db_security");

const today = new Date().toISOString().split("T")[0];
const audit = (user, time) => ({
  REGUSER: user,
  REGDATE: today,
  REGTIME: time,
  MODUSER: null,
  MODDATE: null,
  MODTIME: null,
  ACTIVED: true,
  DELETED: false,
});

const channels = [
  { name: "General", description: "Avisos para todo el equipo", creator: "U001", members: ["U001", "U002", "U003", "U004"] },
  { name: "Desarrollo", description: "Dudas técnicas y revisiones", creator: "U002", members: ["U001", "U002", "U003"] },
  { name: "Soporte", description: "Incidencias de clientes", creator: "U004", members: ["U002", "U004"] },
];

const messages = {
  General: [
    ["U001", "09:00", "Buenos días, la junta semanal es a las 11."],
    ["U003", "09:05", "Enterada, ahí estaré."],
    ["U004", "09:12", "¿Se comparte la presentación después?"],
  ],
  Desarrollo: [
    ["U002", "10:20", "Subí la rama con el cambio del login, ¿alguien la revisa?"],
    ["U003", "10:31", "Yo la veo después de comer."],
  ],
  Soporte: [
    ["U004", "12:02", "Un cliente reporta que no le llegan notificaciones."],
    ["U002", "12:10", "Reviso los logs del socket y te aviso."],
  ],
};

for (const channel of channels) {
  const channelId = new ObjectId();
  db.ZTCHANNELS.insertOne({
    _id: channelId,
    CHANNELID: channelId.toString(),
    CHANNELNAME: channel.name,
    DESCRIPTION: channel.description,
    ...audit(channel.creator, "08:00"),
  });

  db.ZTCHANNELS_USERS.insertMany(
    channel.members.map((userId) => ({ CHANNELID: channelId.toString(), USERID: userId, ...audit(channel.creator, "08:00") }))
  );

  for (const [author, time, text] of messages[channel.name]) {
    const msgId = new ObjectId();
    db.ZTMESSAGES.insertOne({
      _id: msgId,
      MSGID: msgId.toString(),
      CHANNELID: channelId.toString(),
      LONGCONTENT: text,
      ...audit(author, time),
    });

    db.ZTMESSAGES_USERS.insertMany(
      channel.members.map((userId) => ({ MSGID: msgId.toString(), USERID: userId, ACTIVED: true, DELETED: false }))
    );

    // Igual que createMessageService: SENT para cada miembro y READ para el autor
    const status = (userId, statusId) => ({
      MSGID: msgId.toString(),
      USERID: userId,
      REGUSER: author,
      STATUSID: statusId,
      REGDATE: today,
      REGTIME: time,
    });
    db.ZTMESSAGES_STATUS.insertMany([...channel.members.map((userId) => status(userId, "SENT")), status(author, "READ")]);
  }
}

// Una notificación del sistema para todos
const noticeId = new ObjectId();
db.ZTMESSAGES.insertOne({
  _id: noticeId,
  MSGID: noticeId.toString(),
  CHANNELID: "SISTEMA",
  LONGCONTENT: "Bienvenido al entorno de pruebas de mensajería.",
  ...audit("SISTEMA", "07:30"),
});
db.ZTMESSAGES_USERS.insertMany(
  ["U001", "U002", "U003", "U004"].map((userId) => ({ MSGID: noticeId.toString(), USERID: userId, ACTIVED: true, DELETED: false }))
);
