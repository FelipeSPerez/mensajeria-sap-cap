//Se importa la biblioteca Router de express para manejar rutas
import { Router } from "express";

//Se importan las rutas de cada tabla
import ztusers from "./ztusers_route.js";
import auth from "./auth_route.js";
import ztchannels from "./ztchannels_route.js";
import ztmessages from "./ztmessages_route.js";

//Se configuran las rutas para las apis
const routerAPI = (app) => {
  const router = Router();

  app.use("/api", router);

  router.use("/auth", auth);
  router.use("/users", ztusers);
  router.use("/channels", ztchannels);
  router.use("/messages", ztmessages);

  return router;
};

//Se exportan las rutas configuradas para usarse en app.js
export default routerAPI;
