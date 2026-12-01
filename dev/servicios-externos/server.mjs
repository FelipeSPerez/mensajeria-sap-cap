// Sustituto local de los microservicios de usuarios y errores (de otros equipos).
// Responde con la misma envoltura OData que los servicios reales:
// { value: [{ success, data: [{ dataRes }] }] }. Los cambios viven en memoria.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const PORT = Number(process.env.PORT) || 4004;

const users = JSON.parse(readFileSync(new URL("./usuarios.json", import.meta.url))).map((user) => ({
  ...user,
  PROFILE_PIC_URL: `http://localhost:${PORT}/avatars/${user.USERID}.svg`,
  ACTIVED: true,
  DELETED: false,
  DETAIL_ROW: { ACTIVED: true, DELETED: false },
}));

const odata = (dataRes, success = true) => ({ value: [{ success, data: [{ dataRes }] }] });

const avatar = (user) => {
  const initials = user.USERNAME.split(" ").map((part) => part[0]).join("").slice(0, 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#0a6ed1"/><text x="48" y="60" font-family="sans-serif" font-size="36" fill="#fff" text-anchor="middle">${initials}</text></svg>`;
};

const readBody = async (req) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
};

const handleUsers = (processType, usuario = {}) => {
  if (processType === "getAll") return odata(users);

  const user = users.find((u) => u.USERID === usuario.USERID);
  if (!user) return odata(null, false);

  if (processType === "getById") return odata(user);
  if (processType === "updateOne") {
    const { USERID, ...changes } = usuario;
    Object.assign(user, changes);
    return odata(user);
  }
  return odata(null, false);
};

createServer(async (req, res) => {
  // El navegador llama directo al servicio de usuarios
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
  if (req.method === "OPTIONS") return res.writeHead(204).end();

  const url = new URL(req.url, `http://localhost:${PORT}`);

  try {
    if (req.method === "GET" && url.pathname.startsWith("/avatars/")) {
      const user = users.find((u) => `/avatars/${u.USERID}.svg` === url.pathname);
      if (!user) return res.writeHead(404).end();
      return res.writeHead(200, { "Content-Type": "image/svg+xml" }).end(avatar(user));
    }

    if (req.method === "POST" && url.pathname === "/api/users/crud") {
      const { usuario } = await readBody(req);
      const body = handleUsers(url.searchParams.get("ProcessType"), usuario);
      return res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(body));
    }

    if (req.method === "POST" && url.pathname === "/odata/v4/api/error/crud") {
      const { data } = await readBody(req);
      console.error(`[errores] ${data?.SEVERITY} ${data?.ERRORCODE}: ${data?.ERRORMESSAGE}`);
      return res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(odata(data)));
    }

    res.writeHead(404).end();
  } catch (error) {
    console.error(error);
    res.writeHead(400).end();
  }
}).listen(PORT, () => console.log(`Servicios externos simulados en http://localhost:${PORT}`));
