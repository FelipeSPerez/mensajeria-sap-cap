# Mensajería en tiempo real con SAP CAP y UI5

Aplicación de mensajería empresarial con canales, chats directos y notificaciones en tiempo real. El backend está construido sobre **SAP Cloud Application Programming Model (CAP)** y el frontend usa **UI5 Web Components for React** con el lenguaje de diseño SAP Fiori (tema Horizon).

Es el proyecto final de las materias de Desarrollo de Software, Ingeniería Web y Gestión de Proyectos de Software (Instituto Tecnológico de Tepic).

## Contexto: un sistema de microservicios entre equipos

El grupo construyó un sistema más grande repartido en microservicios, uno por equipo. Este repositorio es el del equipo de **mensajería**. Consume los servicios de otros dos equipos:

| Servicio | Equipo | Para qué lo usa la mensajería | Variable |
| --- | --- | --- | --- |
| Usuarios | Usuarios | Login, lista de usuarios, perfil, rol y foto de perfil | `USERS_API_URL` (backend), `VITE_USERS_API_URL` (frontend) |
| Errores | Errores | Bitácora central: se le reporta cuando falla la conexión a MongoDB | `ERRORS_API_URL` (backend, opcional) |

Los equipos compartían la misma base de datos, y cada uno usaba sus propias colecciones. La mensajería es dueña de `ZTCHANNELS`, `ZTCHANNELS_USERS`, `ZTMESSAGES`, `ZTMESSAGES_USERS` y `ZTMESSAGES_STATUS`. Los datos de usuarios se obtienen a través del servicio de usuarios, no leyendo su colección.

El esquema de las colecciones de mensajería está en [docs/BASE_DE_DATOS.md](docs/BASE_DE_DATOS.md).

Ambos servicios son SAP CAP y responden con la misma envoltura OData (`value[0].data[0].dataRes`). Los que aparecen en `.env.example` son los que estaban desplegados durante el curso; pueden ya no estar en línea.

## Funcionalidades

- **Canales y chats directos**: crear, editar y eliminar canales, agregar o quitar miembros y salir de un canal. Cada canal tiene roles (creador / administrador).
- **Mensajes en tiempo real**: envío y edición instantáneos con Socket.IO, borrado con validación de permisos, respuestas y enlaces adjuntos.
- **Confirmaciones de lectura**: estado *enviado / leído*, detalle de "visto por" y contador de no leídos por canal.
- **Notificaciones del sistema**: un canal `SISTEMA` envía avisos a usuarios o a canales completos. Hay un panel de notificaciones y notificaciones nativas del navegador. Los eventos de un usuario desconectado se guardan en cola y se le entregan al reconectarse.
- **Perfil de usuario**: foto de perfil, datos personales y rol, obtenidos de un servicio externo de usuarios.
- **Reportes por rol**: tabla dinámica de actividad. Los usuarios con rol de jefe ven todos los canales y mensajes.
- **Persistencia dual**: la misma API funciona con **MongoDB** o **Azure Cosmos DB**, y se elige por petición desde la interfaz.

## Stack

| Capa | Tecnologías |
| --- | --- |
| Backend | Node.js, **SAP CAP** (`@sap/cds` 8) sobre Express 4, Socket.IO 4, Mongoose 8, Azure Cosmos DB SDK 4, dotenvx |
| Frontend | **React 19**, Vite 7, **UI5 Web Components for React 2** (SAP Fiori Horizon), Tailwind CSS 4, Axios, Socket.IO Client |
| Prototipo UI | **SAPUI5** (plantilla Basic de SAP Fiori, `sap_fiori_web_channels`): vistas XML del módulo de canales con datos simulados |
| Datos | MongoDB (por defecto) y Azure Cosmos DB (API NoSQL) |

## Arquitectura

```mermaid
flowchart LR
  UI["React + UI5 Web Components<br/>Vite :5173"]
  CAP["SAP CAP (OData/REST)<br/>:3020  /api/v1/*"]
  WS["Socket.IO<br/>:3001"]
  DB1[(MongoDB)]
  DB2[(Azure Cosmos DB)]
  USR["Microservicio de usuarios<br/>(otro equipo)"]
  ERR["Microservicio de errores<br/>(otro equipo)"]

  UI -- "HTTP /api" --> CAP
  UI -- "WebSocket /socket.io" --> WS
  CAP --> DB1
  CAP --> DB2
  CAP --> USR
  UI -- "foto y perfil" --> USR
  CAP -. "reporta errores" .-> ERR
  CAP -. "emite notificaciones" .-> WS
```

- El servidor CAP (`backend_cds/server.js`) monta los servicios CDS en `/api/v1/*`. Sobre la misma app de Express levanta un servidor de Socket.IO aparte, en el puerto 3001.
- Cada servicio recibe `DBTYPE` (`mongo` o `cosmos`) y usa el repositorio correspondiente.
- Eventos de socket: `message`, `editmessage` y `nueva_notificacion_sistema`. Cada usuario se une a la sala `user_<id>`.

### Servicios CDS

| Ruta | Acciones principales |
| --- | --- |
| `/api/v1/auth` | `login` |
| `/api/v1/channels` | `getAllChannels`, `createChannel`, `updateChannel`, `deleteChannel`, `addUserToChannel`, `removeUserFromChannel`, `getChannelsSummary` |
| `/api/v1/channel-members` | `getChannelMembers`, `addUserToChannel`, `removeUserFromChannel` |
| `/api/v1/messages` | `createMessage`, `updateMessage`, `deleteMessage`, `getMessagesByChannel`, `markMessagesRead`, `getAllView`, `getUnreadCountByChannel`, `sendNotificacionSistema`, `getMensajesSistema` |
| `/api/v1/external-users` | `getAllUsers`, `getUserById`, `getUsersByIds`, `updateUser` |

## Estructura

```
backend_cds/              Servicio SAP CAP + Socket.IO
  src/routes/             Definiciones de servicios .cds
  src/controllers/        Handlers de CAP
  src/services/           Lógica de negocio (Mongo / Cosmos)
  src/models/             Modelos CDS y esquemas de Mongoose
  src/socket/             Servidor y autenticación de Socket.IO
  src/config/             Conexiones a bases de datos y variables de entorno
frontend_react/           SPA en React con UI5 Web Components
  src/components/         auth, chat, common, layout, profile, reports
  src/context/            Contextos de chat, socket y base de datos
  src/services/           Clientes HTTP
sap_fiori_web_channels/   Prototipo SAPUI5 del módulo de canales
```

## Ejecutar en local

Requisitos:
- **Node.js 22 LTS**. Node 24 o mayor todavía no tiene binarios de `better-sqlite3`, que usa CAP en desarrollo.
- Una instancia de **MongoDB** (local o Atlas).

```bash
# 1. Backend
cd backend_cds
cp .env.example .env          # ajusta DB_CONNECTION_STRING si no usas Mongo local
npm install
npm start                     # CAP en :3020, Socket.IO en :3001

# 2. Frontend (otra terminal)
cd frontend_react
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173

# 3. (Opcional) Prototipo SAPUI5
cd sap_fiori_web_channels
npm install
npm start
```

Para levantar MongoDB rápido con Docker:

```bash
docker run -d --name mongo -p 27017:27017 mongo:7
```

## Variables de entorno

Cada paquete trae su `.env.example`. Los archivos `.env` no se versionan.

**`backend_cds/.env`**

| Variable | Descripción | Valor local |
| --- | --- | --- |
| `HOST`, `PORT` | Host y puerto del servidor CAP | `localhost`, `3020` |
| `DB_CONNECTION_STRING` | Cadena de conexión a MongoDB | `mongodb://localhost:27017` |
| `DB_NAME` | Base de datos de MongoDB | `db_security` |
| `COSMOSDB_ENDPOINT`, `COSMOSDB_KEY`, `COSMOSDB_DATABASE` | Azure Cosmos DB. Si van vacías, Cosmos se deshabilita | vacías |
| `USERS_API_URL` | Microservicio de usuarios (requerido para el login) | URL del servicio |
| `ERRORS_API_URL` | Microservicio de errores. Si va vacía, no se reportan errores | URL del servicio |
| `JWT_SECRET` | Clave para firmar JWT | `change-me` |
| `MONGODB_URI` | Solo para `scripts/setup-dev-data.js` | `mongodb://localhost:27017/ChannelsModel` |

**`frontend_react/.env`**

| Variable | Descripción | Valor local |
| --- | --- | --- |
| `VITE_API_URL` | URL del backend que usa el navegador | `http://localhost:3020` |
| `VITE_USERS_API_URL` | Microservicio de usuarios, para fotos y perfil | URL del servicio |
| `API_PROXY_TARGET` | Destino del proxy `/api` del servidor de Vite | `http://localhost:3020` |
| `SOCKET_PROXY_TARGET` | Destino del proxy `/socket.io` del servidor de Vite | `http://localhost:3001` |

## Despliegue

No hay ramas por ambiente. Para apuntar a otro backend basta con cambiar las variables. Por ejemplo, para el frontend:

```bash
VITE_API_URL=https://mi-servidor.example.com
API_PROXY_TARGET=https://mi-servidor.example.com
SOCKET_PROXY_TARGET=https://mi-servidor.example.com
```
