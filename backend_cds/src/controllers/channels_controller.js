import cds from "@sap/cds";

import { createChannel } from "../services/ztchannels_service.js";

import User from "../models/mongodb/ztusers.js";
import jwt from "jsonwebtoken";

export default class ChannelsClass extends cds.ApplicationService {
  init() {
    this.on("create", async (req) => {
      try {
        const { token } = req.headers.cookie;

        if (!token) {
          console.log("fallo de que no hay token")
          req.error(401, "Fallo de autenticación, no se proporcionó token");
          return;
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || "tu_clave_secreta");

        const user = await User.findById(decoded.userId);
        if (!user || user.status !== "activo") {
          console.log("fallo de token no valido")
          req.error(401, "Token invalido o usuario inactivo");
          return;
        }

        return createChannel(req.data.channel, user.userId);
      } catch (error) {
        console.log("fallo del try", error)
        req.error(401, "Fallo de autenticación, no se proporcionó token");
        return;
      }
    });

    return super.init();
  }
}
