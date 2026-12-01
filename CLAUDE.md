# Mensajería en tiempo real con SAP CAP y UI5

Chat por canales con notificaciones en tiempo real. Backend en SAP CAP (Node.js) con Socket.IO; frontend en React 19 con UI5 Web Components y Tailwind 4. Los datos viven en MongoDB o Azure Cosmos DB, y el usuario elige cuál desde la interfaz.

Es uno de varios microservicios de un proyecto integrador, uno por equipo; este es el de mensajería. Ver "Microservicios de otros equipos".

Varias reglas describen cómo debe quedar el código, no cómo está todo hoy. El código viejo se adapta cuando se toca, un tema por commit. No se reescribe un archivo completo solo para cumplir una regla.

## Comandos

```bash
cd backend_cds && npm start      # CAP en :3020, Socket.IO en :3001
cd frontend_react && npm run dev # Vite en :5173
cd frontend_react && npm run build
cd frontend_react && npm run lint
```

Node 22 LTS. CAP y `better-sqlite3` no compilan con Node 26.

Entorno local: `podman compose -f dev/compose.yaml up -d` levanta MongoDB con datos de prueba (`dev/mongo/seed.js`) y simula los microservicios de usuarios y errores (`dev/servicios-externos/`). Con eso funcionan los `.env.example` tal cual.

Antes de entregar un cambio: `node scripts/smoke-test.mjs` (en `backend_cds`, con el backend corriendo) pasa completo, el frontend compila con `npm run build` y el flujo tocado se prueba en el navegador. Una acción nueva se agrega al smoke test.

## Estructura

```
backend_cds/
  server.js                         # Express + CAP + servidor de Socket.IO
  src/routes/{entidad}_route.cds    # Declaración del servicio y sus acciones
  src/controllers/{entidad}_controller.js
  src/services/{entidad}_service.js
  src/repositories/mongo/{entidad}.js    # Estructura objetivo, ver "Acceso a datos"
  src/repositories/cosmos/{entidad}.js
  src/models/mongodb/{coleccion}.js # Esquemas de Mongoose
  src/socket/socketManager.js
  src/config/                       # Conexiones y lectura del .env
frontend_react/src/
  context/                          # ChatContext, SocketContext, DatabaseContext
  services/chatService.js           # Todas las llamadas HTTP
  components/{area}/{Componente}.jsx
sap_fiori_web_channels/             # Prototipo SAPUI5 con datos simulados, no se conecta al backend
```

## Backend

### Capas
`.cds` declara la acción. El controller lee y valida `req.data`, llama al service y responde. El service tiene la lógica de negocio. El acceso a la base de datos va solo en repositorios (hoy está dentro de los services). El controller no importa modelos de Mongoose ni `getCosmosDB`.

```js
// ❌ Consulta en el controller
const channel = await Channel.findOne({ CHANNELID });

// ✅
const channel = await getChannelByIdService(CHANNELID, dbType);
```

### Acceso a datos
Mongo y Cosmos tienen un repositorio por entidad, con las mismas funciones y la misma firma. El service elige el repositorio una vez y no repite `if (dbType === "mongo")` en cada función.

```js
// src/repositories/mongo/{entidad}.js y src/repositories/cosmos/{entidad}.js
export const find{Entidad}ById = async (id) => { ... };

// src/services/{entidad}_service.js
import * as mongo{Entidad} from "../repositories/mongo/{entidad}.js";
import * as cosmos{Entidad} from "../repositories/cosmos/{entidad}.js";

const repo = (dbType) => (dbType === "cosmos" ? cosmos{Entidad} : mongo{Entidad});

export const get{Entidad}ByIdService = async (id, dbType) => {
  const {entidad} = await repo(dbType).find{Entidad}ById(id);
  if (!{entidad}) throw new Error("{Entidad} no encontrado");
  return {entidad};
};
```

Una función nueva se escribe en los dos repositorios en el mismo commit. Si algo existe solo para Mongo, la función de Cosmos lanza un error explícito; no devuelve `[]`.

### Consultas a Cosmos
Todo valor va como parámetro. No se concatenan valores en el texto de la consulta. Para listas se usa `ARRAY_CONTAINS`.

```js
// ❌ Inyección: el ID llega del cliente
query: `SELECT * FROM c WHERE c.CHANNELID IN (${ids.map((id) => `'${id}'`).join(",")})`

// ✅
query: "SELECT * FROM c WHERE ARRAY_CONTAINS(@ids, c.CHANNELID) AND c.DELETED = false",
parameters: [{ name: "@ids", value: ids }],
```

### Tipo de base de datos
El frontend lo manda en el header `X-DB-Type` (`mongo` o `cosmos`) desde el interceptor de `apiClient`. El controller lo obtiene con `getDbType(req)` de `src/config/dbType.js`. No va en el body ni en query params, y las acciones del `.cds` no lo declaran.

### Validación y errores
Las validaciones van al inicio del controller, antes de llamar al service, y responden 400. El service lanza un error cuando la operación no procede. El controller captura, registra el error completo en el servidor y responde con un mensaje fijo. `error.message` de Mongo o Cosmos no sale al cliente.

```js
this.on("{accion}", async (req) => {
  const { {CAMPO} } = req.data;
  const dbType = getDbType(req);
  if (!{CAMPO}) return req.error(400, "Falta {CAMPO}");

  try {
    return await {accion}Service({CAMPO}, dbType);
  } catch (error) {
    console.error("{accion}:", error);
    return req.error(500, "No se pudo {descripción de la acción}");
  }
});
```

### Logs
`console.error` en el `catch` con el nombre de la acción. No se dejan `console.log` de depuración ni logs que impriman mensajes, usuarios o documentos completos.

### Socket.IO
Cada cambio que otros usuarios deben ver en vivo emite un evento desde el backend después de guardar en la BD. El frontend escucha los eventos en `App.jsx`. Un evento que el frontend escucha tiene que existir en el backend, y al revés.

| Evento | Lo emite |
|---|---|
| `message` | socketManager, reenvía lo que manda el cliente |
| `editmessage` | socketManager, reenvía lo que manda el cliente |
| `deletemessage` | Nadie: el frontend lo escucha pero el backend aún no lo emite |
| `nueva_notificacion_sistema` | `sendSocketNotifications` en ztmessages_service.js |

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
No se usa `alert()`. Los avisos de éxito o error usan `Toast` de `@ui5/webcomponents-react`, sin emojis en el texto.

## Simplicidad

- Escribir para el caso que existe hoy. No se agregan parámetros, helpers ni componentes "por si se reutilizan".
- Antes de escribir una función, buscar si ya existe en `services/`, `context/` o en el service del backend.
- El código que no se usa se borra, no se comenta. Git conserva la historia.
- Un comentario explica por qué, no qué hace la línea. Sin comentarios de numeración ni emojis.

## Seguridad

Pendiente conocido: el backend toma `USERID` del body y el socket acepta cualquier objeto como token, así que el servidor no sabe quién hace la petición. Hasta que exista autenticación con JWT, no se agregan permisos nuevos que dependan de `USERID` del body sin anotarlo en el commit.

Nunca se versionan `.env`, llaves ni cadenas de conexión. Una variable nueva se agrega a `.env.example` con un valor que funcione en local.

## Git

- La rama base es `main`. Se hace push directo a `main`, un commit por tema.
- Una refactorización no cambia comportamiento en el mismo commit.
- Mensajes con prefijo (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`) que describen el cambio, no a quién lo escribió.
- Los commits no llevan `Co-Authored-By` de herramientas de IA.
