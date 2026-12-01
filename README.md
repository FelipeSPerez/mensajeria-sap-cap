# Mensajería en tiempo real con SAP CAP y UI5

Aplicación de mensajería empresarial con canales y notificaciones en tiempo real. El backend está construido sobre **SAP Cloud Application Programming Model (CAP)** y el frontend usa **UI5 Web Components for React** con el lenguaje de diseño SAP Fiori (tema Horizon).

Es el proyecto final de las materias de Desarrollo de Software, Ingeniería Web y Gestión de Proyectos de Software (Instituto Tecnológico de Tepic). El grupo construyó un sistema repartido en microservicios, uno por equipo; este repositorio es el de **mensajería**, que se integra con los microservicios de **usuarios** (login, perfil, rol y foto) y de **errores** (bitácora central).

## Funcionalidades

- **Canales**: crear, editar y eliminar canales, agregar o quitar miembros y salir de un canal. El creador del canal o un usuario con rol de jefe pueden quitar miembros.
- **Mensajes en tiempo real**: envío, edición y borrado instantáneos con Socket.IO; solo el autor edita o borra sus mensajes.
- **Confirmaciones de lectura**: estado *enviado / leído*, detalle de "visto por" y contador de no leídos por canal.
- **Notificaciones del sistema**: avisos a usuarios o a canales completos, con panel de notificaciones y notificaciones nativas del navegador. Los eventos de un usuario desconectado se entregan al reconectarse.
- **Perfil de usuario**: foto, datos personales y rol, obtenidos del microservicio de usuarios.
- **Reportes**: tabla dinámica de actividad; el rol de jefe ve los mensajes de todos los canales.
- **Sesión con JWT**: el backend emite un token al iniciar sesión y con él identifica al usuario en la API y en el socket.
- **Persistencia dual**: la misma API funciona con **MongoDB** o **Azure Cosmos DB**, y se elige desde la interfaz.

## Stack

| Capa | Tecnologías |
| --- | --- |
| Backend | Node.js, **SAP CAP** (`@sap/cds` 8) sobre Express 4, Socket.IO 4, Mongoose 8, Azure Cosmos DB SDK 4 |
| Frontend | **React 19**, Vite 7, **UI5 Web Components for React 2** (SAP Fiori Horizon), Tailwind CSS 4, Axios, Socket.IO Client |
| Prototipo UI | **SAPUI5** (`sap_fiori_web_channels`): vistas XML del módulo de canales |
| Datos | MongoDB y Azure Cosmos DB (API NoSQL). Esquema en [docs/BASE_DE_DATOS.md](docs/BASE_DE_DATOS.md) |

## Arquitectura

```mermaid
flowchart LR
  UI["React + UI5 Web Components<br/>:5173"]
  CAP["SAP CAP<br/>:3020 /api/v1/*"]
  WS["Socket.IO<br/>:3001"]
  DB1[(MongoDB)]
  DB2[(Azure Cosmos DB)]
  USR["Microservicio de usuarios"]
  ERR["Microservicio de errores"]

  UI -- "HTTP /api" --> CAP
  UI -- "WebSocket" --> WS
  UI -- "foto y perfil" --> USR
  CAP --> DB1
  CAP --> DB2
  CAP --> USR
  CAP -. "errores" .-> ERR
```

El servidor CAP expone acciones en `/api/v1/auth`, `/channels`, `/channel-members`, `/messages` y `/external-users`. Sobre la misma app de Express corre el servidor de Socket.IO, que distribuye mensajes nuevos, ediciones y notificaciones. El frontend indica la base de datos activa en el header `X-DB-Type`.

## Probar en local

Requisitos: Node.js 22 y Podman o Docker.

```bash
# 1. MongoDB, emulador de Cosmos DB y los microservicios de usuarios y errores simulados
podman compose -f dev/compose.yaml up -d    # o: docker compose -f dev/compose.yaml up -d

# 2. Backend (CAP en :3020, Socket.IO en :3001)
cd backend_cds
cp .env.example .env
npm install
npm run seed    # datos de prueba en MongoDB y Cosmos DB
npm start

# 3. Frontend (otra terminal), abrir http://localhost:5173
cd frontend_react
cp .env.example .env
npm install
npm run dev
```

Usuarios de prueba. Se inicia sesión con el correo y el alias: el sistema no tiene contraseñas propias, las credenciales las valida el microservicio de usuarios.

| Correo | Alias | Rol |
| --- | --- | --- |
| `ana@example.com` | `ana` | Jefe |
| `bruno@example.com` | `bruno` | Usuario |
| `carla@example.com` | `carla` | Usuario |
| `diego@example.com` | `diego` | Usuario |

Para ver el tiempo real, abre dos navegadores (o una ventana privada) con usuarios distintos en el mismo canal.

Prueba de la API de punta a punta, con el backend corriendo:

```bash
cd backend_cds && npm run smoke-test
```

Para reiniciar los datos de prueba: `podman compose -f dev/compose.yaml down -v`, levantarlo de nuevo y correr `npm run seed`.

## Variables de entorno

Cada paquete trae un `.env.example` que funciona con el entorno de `dev/compose.yaml`.

| Variable | Paquete | Descripción |
| --- | --- | --- |
| `PORT` | backend | Puerto del servidor CAP |
| `DB_CONNECTION_STRING`, `DB_NAME` | backend | MongoDB |
| `COSMOSDB_ENDPOINT`, `COSMOSDB_KEY`, `COSMOSDB_DATABASE` | backend | Azure Cosmos DB (en local, el emulador). Vacías = Cosmos deshabilitado |
| `USERS_API_URL` | backend | Microservicio de usuarios |
| `ERRORS_API_URL` | backend | Microservicio de errores. Vacía = no se reportan errores |
| `JWT_SECRET` | backend | Clave con la que se firman los tokens de sesión |
| `VITE_API_URL` | frontend | URL del backend |
| `VITE_USERS_API_URL` | frontend | Microservicio de usuarios |
| `API_PROXY_TARGET`, `SOCKET_PROXY_TARGET` | frontend | Destinos del proxy de Vite para `/api` y `/socket.io` |

Para apuntar a otro servidor solo se cambian estas variables; no hay código ni ramas por ambiente.

## Estructura

```
backend_cds/              Servicio SAP CAP + Socket.IO
  src/routes/             Definiciones de servicios .cds
  src/controllers/        Handlers de CAP
  src/services/           Lógica de negocio
  src/db/                 Capa de datos con implementación para MongoDB y Cosmos DB
  src/socket/             Servidor de Socket.IO
  scripts/                Datos de prueba (seed) y prueba de la API (smoke-test)
frontend_react/           SPA en React con UI5 Web Components
  src/components/         auth, chat, common, layout, profile, reports
  src/context/            Estado de chat, socket y base de datos activa
  src/services/           Clientes HTTP
sap_fiori_web_channels/   Prototipo SAPUI5 del módulo de canales
dev/                      Entorno local: MongoDB, emulador de Cosmos DB y microservicios simulados
docs/                     Esquema de la base de datos
```
