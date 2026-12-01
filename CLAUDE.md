# Mensajería en tiempo real con SAP CAP y UI5

Chat por canales con notificaciones en tiempo real. Backend en SAP CAP (Node.js) con Socket.IO; frontend en React 19 con UI5 Web Components y Tailwind 4. Los datos viven en MongoDB o Azure Cosmos DB, y el usuario elige cuál desde la interfaz.

Es uno de varios microservicios de un proyecto integrador, uno por equipo; este es el de mensajería. Ver "Microservicios de otros equipos".

## Comandos

```bash
podman compose -f dev/compose.yaml up -d  # MongoDB, emulador de Cosmos DB y servicios externos simulados
cd backend_cds && npm run seed            # Datos de prueba en ambas bases (solo si están vacías)
cd backend_cds && npm start               # CAP en :3020, Socket.IO en :3001
cd backend_cds && npm run smoke-test      # Recorre la API en Mongo y Cosmos (con el backend corriendo)
cd frontend_react && npm run dev          # Vite en :5173
cd frontend_react && npm run build
cd frontend_react && npm run lint
```

Node 22 LTS. CAP y `better-sqlite3` no compilan con Node 26. Con el entorno de `dev/` funcionan los `.env.example` tal cual; los servicios de usuarios y errores simulados están en `dev/servicios-externos/`.

Antes de entregar un cambio: el smoke test pasa completo, el frontend compila y el flujo tocado se prueba en el navegador. Una acción nueva se agrega al smoke test.

## Estructura

```
backend_cds/
  server.js                          # Express + CAP + servidor de Socket.IO
  src/routes/{entidad}_route.cds     # Declaración del servicio y sus acciones
  src/controllers/{entidad}_controller.js
  src/services/{entidad}_service.js  # Lógica de negocio
  src/db/                            # Capa de datos: index.js elige mongo.js o cosmos.js
  src/errors.js                      # AppError y handle()
  src/auth.js                        # Validación del JWT (auth de CAP) y firma de tokens
  src/socket/socketManager.js
  src/config/                        # Conexiones y lectura del .env
  scripts/seed.mjs, scripts/smoke-test.mjs
frontend_react/src/
  context/                           # ChatContext, SocketContext, DatabaseContext
  services/chatService.js            # Todas las llamadas HTTP
  components/{area}/{Componente}.jsx
dev/                                 # compose.yaml y servicios externos simulados
sap_fiori_web_channels/              # Prototipo SAPUI5 con datos simulados
```

## Backend

### Capas
`.cds` declara la acción y quién puede llamarla (`@requires`). El controller valida `req.data`, toma el usuario de `req.user.id`, llama al service y responde con `JSON.stringify`. El service tiene la lógica de negocio y usa la capa de datos. El controller no toca la base de datos.

### Acceso a datos
`getStore(dbType)` de `src/db/index.js` devuelve `mongo.js` o `cosmos.js`. Los dos exponen las mismas funciones (`find`, `findOne`, `insert`, `insertMany`, `update`) con filtros de igualdad `{ CAMPO: valor }`; un arreglo como valor significa "uno de estos". El service no repite `if (dbType === "mongo")`.

```js
// src/services/{entidad}_service.js
export const get{Entidad} = async (id, dbType) => {
  const {entidad} = await getStore(dbType).findOne("{COLECCION}", { {ID}: id, ACTIVED: true, DELETED: false });
  if (!{entidad}) throw new AppError(404, "{Entidad} no encontrado");
  return {entidad};
};
```

Los identificadores (`CHANNELID`, `MSGID`) se generan con `newId()` y la fecha y hora de auditoría con `timestamp()`, ambos de `src/db/index.js`. Una operación que la interfaz de `src/db` no cubre se agrega en `mongo.js` y `cosmos.js` en el mismo commit.

### Consultas a Cosmos
Todo valor va como parámetro, nunca concatenado en el texto de la consulta. Para listas se usa `ARRAY_CONTAINS(@lista, c.CAMPO)`. `cosmos.js` ya lo hace así.

### Tipo de base de datos
El frontend lo manda en el header `X-DB-Type` (`mongo` o `cosmos`) desde el interceptor de `apiClient`. El controller lo obtiene con `getDbType(req)` de `src/config/dbType.js`. No va en el body ni en query params, y las acciones del `.cds` no lo declaran.

### Validación y errores
Cada handler se envuelve en `handle(req, "{accion}", fn)` de `src/errors.js`. Las validaciones de entrada van al inicio y responden con `req.reject(400, ...)`. Cuando la operación no procede, el service lanza `AppError(status, mensaje)` y ese mensaje llega al usuario. Cualquier otro error se registra en el servidor y el cliente recibe un mensaje genérico.

```js
this.on("{accion}", (req) =>
  handle(req, "{accion}", async () => {
    const { {CAMPO} } = req.data;
    if (!{CAMPO}) return req.reject(400, "Falta {CAMPO}");
    return JSON.stringify(await {accion}({CAMPO}, getDbType(req)));
  })
);
```

### Logs
`handle()` registra los errores inesperados con el nombre de la acción. No se dejan `console.log` de depuración ni logs que impriman mensajes, usuarios o documentos completos.

### Socket.IO
El backend emite los eventos después de guardar en la base de datos, solo a los usuarios que deben verlos (`socketManager.sendToUser`). El cliente no reenvía eventos. El frontend los escucha en `App.jsx`. Un evento que el frontend escucha tiene que existir en el backend, y al revés.

| Evento | Lo emite (messages_service.js) | Lo reciben |
|---|---|---|
| `message` | `createMessage` | Los demás miembros del canal |
| `editmessage` | `updateMessage` | Los demás miembros del canal |
| `deletemessage` | `deleteMessage` | Los demás miembros del canal |
| `nueva_notificacion_sistema` | `sendSystemNotification` | Destinatarios de la notificación |

### Microservicios de otros equipos
El login, los usuarios, roles y fotos vienen del microservicio de usuarios (`USERS_API_URL`, `external_users_service.js`). Los errores críticos se reportan al microservicio de errores (`ERRORS_API_URL`, opcional). No los mantiene este equipo: no se cambia su contrato ni se replica su lógica aquí.

- Su URL sale del `.env`, nunca escrita en el código.
- Mensajería solo escribe en sus colecciones (`ZTCHANNELS*`, `ZTMESSAGES*`). Los datos de usuarios se piden al servicio de usuarios, no se leen de su colección.
- El esquema de las colecciones está en `docs/BASE_DE_DATOS.md`. Un campo o colección nueva se documenta ahí en el mismo cambio.
- Ambos responden con la envoltura OData de CAP: `value[0].data[0].dataRes`. Se desenvuelve en la función que llama al servicio, no en cada componente.

## Frontend

### Llamadas al backend
Toda llamada HTTP va en `services/chatService.js` con `apiClient`. Los componentes no usan `axios` ni `fetch` directo. El header `X-DB-Type` lo agrega el interceptor de `apiClient`, no cada función. La base activa vive en `DatabaseContext`.

### Componentes
Export nombrado. `export default` solo para `App.jsx`.

```jsx
export const {Componente} = ({ prop }) => {
  return <div>{prop}</div>;
};
```

La interfaz usa componentes de `@ui5/webcomponents-react`. Tailwind es para espaciado y layout, no para recrear un componente que UI5 ya tiene.

### Asincronía
`async/await` con `try/catch/finally`, sin `.then()`. El estado de carga se apaga en `finally`.

### Avisos al usuario
No se usa `alert()`. Los avisos de éxito o error usan `useToast()` de `context/ToastContext.jsx`, sin emojis en el texto. El mensaje de error del backend se obtiene con `errorMessage(error, textoDeRespaldo)` de `chatService.js`. Para confirmar acciones destructivas se usa `confirm()`.

## Simplicidad

- Escribir para el caso que existe hoy. No se agregan parámetros, helpers ni componentes "por si se reutilizan".
- Antes de escribir una función, buscar si ya existe en `services/`, `context/` o en el service del backend.
- El código que no se usa se borra, no se comenta. Git conserva la historia.
- Un comentario explica por qué, no qué hace la línea. Sin comentarios de numeración ni emojis.

## Seguridad

El login (`auth_service.js`) valida correo y alias contra el microservicio de usuarios y emite un JWT firmado con `JWT_SECRET`. `src/auth.js` es el `auth` de CAP: valida el token y deja el usuario en `req.user.id`. Los servicios llevan `@requires: 'authenticated-user'`; solo `login` y `sendNotificacionSistema` (la llaman otros microservicios) son públicas. El socket valida el mismo token.

El usuario que hace la petición siempre es `req.user.id`. Las acciones no reciben `USERID`, `REGUSER` ni `MODUSER` del usuario de la sesión; `USERID` en un parámetro es otro usuario (el miembro que se agrega o se quita). El token también trae el rol del usuario (`jefe`, `usuario`), tomado de `ROLEID` del microservicio de usuarios. Un permiso por rol se declara en el `.cds` (`@requires: 'jefe'`) o se consulta con `req.user.is("jefe")` y se pasa al service. Los permisos por dato (autor del mensaje, creador del canal) se validan en el service con `AppError(403, ...)`.

Cada controller termina `init()` con `return super.init()`; sin eso CAP no aplica el `@requires` de cada acción.

```js
this.on("{accion}", (req) =>
  handle(req, "{accion}", async () => JSON.stringify(await {accion}(req.data.{CAMPO}, req.user.id, getDbType(req))))
);
```

En el frontend, el token se guarda en `localStorage` al iniciar sesión y el interceptor de `apiClient` lo manda en `Authorization`. Un 401 cierra la sesión.

Nunca se versionan `.env`, llaves ni cadenas de conexión. Una variable nueva se agrega a `.env.example` con un valor que funcione en local.

## Git

- La rama base es `main`. Se hace push directo a `main`, un commit por tema.
- Una refactorización no cambia comportamiento en el mismo commit.
- Mensajes con prefijo (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`) que describen el cambio, no a quién lo escribió.
- Los commits no llevan `Co-Authored-By` de herramientas de IA.
