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
    key MSGID       : String; // Cambiado a String para coincidir con Mongo/UUID
        CHANNELID   : String;
        TITLE       : String;       // Nuevo
        CONTENT     : String(500);  // Nuevo
        LONGCONTENT : String(1000);
        
        REGDATE     : Date;
        REGTIME     : String(10);
        REGUSER     : String;
        
        MODDATE     : Date;         // Nuevo
        MODTIME     : String(10);   // Nuevo
        MODUSER     : String;       // Nuevo
        
        ACTIVED     : Boolean;      // Nuevo
        DELETED     : Boolean;      // Nuevo
}

entity ZTMESSAGES_STATUS {
    key ID       : UUID; // CDS necesita una key primaria
        MSGID    : String;
        USERID   : String;
        STATUSID : String;
        REGDATE  : String;
        REGTIME  : String;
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
