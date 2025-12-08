// using { zt } from '../models/ztmodels';

@impl: 'src/controllers/messages_controller.js'

service MessagesRoutes @(path: '/api/v1/messages') {

    action getAllView() returns String;

    action createMessage(
        ZTMESSAGE: {
            CHANNELID  : String;
            LONGCONTENT: String;
            REGUSER    : String;
        }
    ) returns String;

    action getAllMessages() returns String;

    action updateMessage(
        MSGID: String,
        LONGCONTENT: String,
        USERID: String,
        DBTYPE: String,
    ) returns String;
    
    action deleteMessage(
        MSGID: String,
        USERID: String,
        DBTYPE: String,
    ) returns String;

    action markMessagesRead(
        READ_RECEIPTS: array of {
            MSGID: String;
            USERID: String;
        }
    ) returns String;

    action getAllMessageStatus() returns String;

    action getMessagesByChannel(
        CHANNELID: String,
        DBTYPE: String,
    ) returns String;

    action getUnreadCountByChannel(
        USERID: String,
        CHANNELID: String
    ) returns String;

    action getMensajesSistema(
        USERID: String,
    ) returns String;

    action markMensajesSistemaRead(
        USERID: String,
    ) returns String;

    action sendNotificacionSistema(
        RECEIPTS: array of String,
        CHANNELS: array of String,
        CONTENT: String,
        LINK: String,
    ) returns String;
}
