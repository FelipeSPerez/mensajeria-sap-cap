# Base de datos del microservicio de mensajería

Esquema reconstruido a partir de los modelos de Mongoose (`backend_cds/src/models/mongodb/`) y de las consultas de los services. Las bases originales del curso (MongoDB Atlas y Azure Cosmos DB) ya no están en línea.

La base de datos era compartida entre los equipos del proyecto; cada microservicio usaba sus propias colecciones. Las de este documento son las de mensajería. Los usuarios pertenecen al microservicio de usuarios y aquí solo se referencian por `USERID`.

Las mismas colecciones existen en MongoDB y, con el mismo nombre, como contenedores en Cosmos DB.

## Diagrama

```mermaid
erDiagram
  ZTCHANNELS ||--o{ ZTCHANNELS_USERS : "miembros"
  ZTCHANNELS ||--o{ ZTMESSAGES : "mensajes"
  ZTMESSAGES ||--o{ ZTMESSAGES_STATUS : "estado por receptor"
  ZTMESSAGES ||--o{ ZTMESSAGES_USERS : "destinatarios"
  USUARIO ||--o{ ZTCHANNELS_USERS : "pertenece"
  USUARIO ||--o{ ZTMESSAGES_STATUS : "recibe"
  USUARIO ||--o{ ZTMESSAGES_USERS : "recibe"

  ZTCHANNELS {
    string CHANNELID PK
    string CHANNELNAME
    string DESCRIPTION
    string REGUSER "creador"
  }
  ZTCHANNELS_USERS {
    string CHANNELID FK
    string USERID FK
  }
  ZTMESSAGES {
    string MSGID PK
    string CHANNELID FK "o SISTEMA"
    string TITLE
    string CONTENT
    string LONGCONTENT
    string LINK
    string REGUSER "autor"
  }
  ZTMESSAGES_STATUS {
    string MSGID FK
    string USERID FK "receptor"
    string REGUSER "autor"
    string STATUSID "SENT o READ"
  }
  ZTMESSAGES_USERS {
    string MSGID FK
    string USERID FK
  }
  USUARIO {
    string USERID PK "microservicio de usuarios"
  }
```

## Campos comunes

Casi todas las colecciones llevan auditoría y borrado lógico:

| Campo | Tipo | Uso |
| --- | --- | --- |
| `REGUSER`, `REGDATE`, `REGTIME` | String | Quién y cuándo creó el registro. Fecha `YYYY-MM-DD`, hora `HH:MM` |
| `MODUSER`, `MODDATE`, `MODTIME` | String, default `null` | Última modificación |
| `ACTIVED` | Boolean, default `true` | Registro activo |
| `DELETED` | Boolean, default `false` | Borrado lógico. Las consultas filtran `DELETED: false` |

`ZTMESSAGES_STATUS` solo tiene `REGUSER`, `REGDATE` y `REGTIME`. `ZTMESSAGES_USERS` solo tiene `ACTIVED` y `DELETED`.

## Colecciones

### ZTCHANNELS
Canales y chats directos.

| Campo | Tipo | Notas |
| --- | --- | --- |
| `CHANNELID` | String | En Mongo es el `_id` convertido a texto; en Cosmos, un UUID |
| `CHANNELNAME` | String | |
| `DESCRIPTION` | String | |
| `REGUSER` | String | `USERID` del creador |

### ZTCHANNELS_USERS
Miembros de cada canal. Un documento por par canal–usuario. Quitar a alguien de un canal es borrado lógico.

| Campo | Tipo |
| --- | --- |
| `CHANNELID` | String |
| `USERID` | String |

### ZTMESSAGES
Mensajes de canal y notificaciones del sistema.

| Campo | Tipo | Notas |
| --- | --- | --- |
| `MSGID` | String | En Mongo es el `_id` convertido a texto |
| `CHANNELID` | String | Canal del mensaje. Las notificaciones del sistema usan `"SISTEMA"` |
| `TITLE` | String | |
| `CONTENT` | String | Vista previa |
| `LONGCONTENT` | String | Texto completo |
| `LINK` | String | Enlace adjunto |
| `REGUSER` | String | Autor. `"SISTEMA"` en notificaciones |

### ZTMESSAGES_STATUS
Confirmaciones de lectura: un documento por mensaje y receptor.

| Campo | Tipo | Notas |
| --- | --- | --- |
| `MSGID` | String | Requerido |
| `USERID` | String | Receptor. Requerido |
| `REGUSER` | String | Autor del mensaje. Requerido |
| `STATUSID` | String | `SENT` (default) o `READ` |

### ZTMESSAGES_USERS
Destinatarios de cada mensaje. Las notificaciones del sistema la usan para saber a quién le llega cada aviso.

| Campo | Tipo |
| --- | --- |
| `MSGID` | String |
| `USERID` | String |

## Datos del microservicio de usuarios

No se guardan aquí. El servicio de usuarios responde con estos campos, que la mensajería lee:

| Campo | Uso |
| --- | --- |
| `USERID` | Identificador que se guarda en las colecciones de arriba |
| `USERNAME`, `ALIAS`, `EMAIL`, `PHONENUMBER` | Nombre a mostrar y login (email + alias) |
| `ROLES[0].ROLEID` | Rol, con formato `ROL.MODULO`. Define si el usuario ve reportes de todos |
| `PROFILE_PIC_URL`, `BIRTHDATE` | Perfil |
| `CEDIID`, `COMPANYID` | Organización |

## Restos sin uso

- `models/mongodb/ztusers.js` (colección `ztusers`) es un esquema de usuarios anterior al microservicio de usuarios. Solo lo importan `scripts/setup-dev-data.js` y, sin usarlo, `ztmessages_status_service.js`.
- `models/ztmodels.cds` declara entidades CDS (`Files`, `Reactions`, `Channels`, `Users`…) que ningún servicio usa; la persistencia real es la de este documento.
