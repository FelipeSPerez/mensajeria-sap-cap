// using { zt } from '../models/ztmodels';

@impl: 'src/controllers/messages_controller.js'

service MessagesRoutes @(path: '/api/v1/messages') {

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
        USERID: String
    ) returns String;
    
    action deleteMessage() returns String;
}
