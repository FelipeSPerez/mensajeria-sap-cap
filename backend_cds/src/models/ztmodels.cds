namespace zt;

using {
    managed,
    cuid
} from '@sap/cds/common';

entity Files : managed {
    key ID : UUID;
}

entity Reactions : cuid {
    user     : Association to one Users;
    reaction : String;
}

entity ZTMESSAGES {
    key MSGID       : Integer;
        CHANNELID   : Integer;
        REGDATE     : Date;
        REGTIME     : String(10);
        LONGCONTENT : String(1000);
        REGUSER     : String;
}

entity Channels : managed {
    key ID            : UUID;
        name          : String;
        description   : String;
        user          : Association to one Users;
        users         : Association to many Users;
        blocked_users : Association to many Users;
        isPrivate     : Boolean;
}

entity Users : managed {
    key ID       : UUID;
        username : String @unique;
        password : String;
        email    : String @unique;
        type     : String;
        status   : String;
        cediid   : Int64;
}
