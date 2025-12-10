import cds from "@sap/cds";

import {
  createChannelService,
  getAllChannelsService,
  getChannelByIdService,
  updateChannelService,
  deleteChannelService,
  getChannelsSummaryService,
} from "../services/ztchannels_service.js";

import { addUserToChannelService, removeUserFromChannelService } from "../services/ztchannels_users_service.js";

export default class ChannelsClass extends cds.ApplicationService {
  init() {
    //Obtener todos los canales
    this.on("getAllChannels", async (req) => {
      try {
        const userID = req.data?.USERID;
        const dbType = req.data?.DBTYPE; // ← Valor por defecto: mongo

        if (!userID) {
          req.error(400, "Falta el parámetro USERID");
          return;
        }

        let channels = [];
        channels = await getAllChannelsService(userID, dbType);
        return JSON.stringify(channels);
      } catch (error) {
        console.error("❌ Error en controlador getAllChannels:", error);
        req.error(500, error.message);
      }
    });

    //Obtener canal por ID
    this.on("getChannelById", async (req) => {
      try {
        const { CHANNELID } = req.data;
        const channel = await getChannelByIdService(CHANNELID);
        return channel;
      } catch (error) {
        req.error(404, error.message);
      }
    });

    //Crear canal
    this.on("createChannel", async (req) => {
      try {
        const { ZTCHANNEL } = req.data;

        if (!ZTCHANNEL || !ZTCHANNEL.CHANNELNAME || !ZTCHANNEL.REGUSER) {
          req.error(400, "Faltan campos obligatorios en ZTCHANNEL");
          return;
        }

        // Leer dbType desde query params, por defecto "mongo"
        const dbType = (req.query?.dbType || req._?.req?.query?.dbType || "mongo").toLowerCase();

        const newChannel = await createChannelService(ZTCHANNEL, dbType);
        return newChannel;
      } catch (error) {
        console.error("Error en createChannel controlador:", error);
        req.error(500, error.message);
      }
    });

    // Actualizar canal
    this.on("updateChannel", async (req) => {
      try {
        const { CHANNELID, ZTCHANNEL, USERID } = req.data;

        // Detectar base de datos igual que en deleteChannel
        const dbType = (req.query?.dbType || req._?.req?.query?.dbType || "mongo").toLowerCase();

        if (!USERID) {
          req.error(400, "Falta el parámetro USERID para validar permisos");
          return;
        }

        // Pasamos dbType al servicio
        const updated = await updateChannelService(CHANNELID, ZTCHANNEL, USERID, dbType);

        return updated;
      } catch (error) {
        console.error("Error en controlador updateChannel:", error);
        req.error(500, error.message);
      }
    });

    //Eliminar canal
    this.on("deleteChannel", async (req) => {
      try {
        const { CHANNELID, USERID } = req.data;
        const dbType = (req.query?.dbType || req._?.req?.query?.dbType || "mongo").toLowerCase();

        if (!USERID) {
          req.error(400, "Falta el parámetro USERID para validar permisos");
          return;
        }

        const result = await deleteChannelService(CHANNELID, USERID, dbType);
        return result;
      } catch (error) {
        console.error("Error en controlador deleteChannel:", error);
        req.error(500, error.message);
      }
    });

    this.on("addUserToChannel", async (req) => {
      try {
        const { CHANNELID, USERID, REGUSER } = req.data;
        const result = await addUserToChannelService(CHANNELID, USERID, REGUSER);
        return result;
      } catch (error) {
        console.error(" Error en addUserToChannel:", error);
        req.error(500, error.message);
      }
    });

    //Eliminar usuario de canal
    this.on("removeUserFromChannel", async (req) => {
      try {
        const { CHANNELID, USERID, MODUSER } = req.data;
        const result = await removeUserFromChannelService(CHANNELID, USERID, MODUSER);
        return result;
      } catch (error) {
        console.error(" Error en removeUserFromChannel:", error);
        req.error(500, error.message);
      }
    });

    // 🚀 OPTIMIZADO: Obtener resumen de canales (último mensaje + conteo no leídos)
    this.on("getChannelsSummary", async (req) => {
      try {
        const userID = req.data?.USERID;
        const DBTYPE = req.data?.DBTYPE; // ⬅️ NUEVO

        if (!userID) {
          req.error(400, "Falta el parámetro USERID");
          return;
        }

        const summary = await getChannelsSummaryService(userID, DBTYPE);

        return JSON.stringify(summary);
      } catch (error) {
        console.error("Error en getChannelsSummary:", error);
        req.error(500, error.message);
      }
    });
  }
}
