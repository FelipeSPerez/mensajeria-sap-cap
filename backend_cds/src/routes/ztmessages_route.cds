// El usuario que hace la petición sale del token (req.user.id), no de los parámetros.
// Cada acción declara @requires porque sendNotificacionSistema es pública.
@impl: 'src/controllers/messages_controller.js'
service MessagesRoutes @(path: '/api/v1/messages') {

    // Reporte de actividad de todos los canales: solo para el rol jefe
    @requires: 'jefe'
    action getAllMessages() returns String;

    @requires: 'authenticated-user'
    action getMessagesByChannel(
        CHANNELID: String
    ) returns String;

    @requires: 'authenticated-user'
    action createMessage(
        ZTMESSAGE: {
            CHANNELID  : String;
            LONGCONTENT: String;
        }
    ) returns String;

    @requires: 'authenticated-user'
    action updateMessage(
        MSGID: String,
        LONGCONTENT: String
    ) returns String;

    @requires: 'authenticated-user'
    action deleteMessage(
        MSGID: String
    ) returns String;

    @requires: 'authenticated-user'
    action markMessagesRead(
        MSGIDS: array of String
    ) returns String;

    @requires: 'authenticated-user'
    action getAllView(
        MSGID: String
    ) returns String;

    @requires: 'authenticated-user'
    action getMensajesSistema() returns String;

    @requires: 'authenticated-user'
    action markMensajesSistemaRead() returns String;

    // Pública: la llaman otros microservicios del sistema para avisar a usuarios o canales
    action sendNotificacionSistema(
        RECEIPTS: array of String,
        CHANNELS: array of String,
        CONTENT: String,
        LINK: String
    ) returns String;
}
