// src/services/reportsService.js
import * as chatService from './chatService';

export const getClientSideUserReport = async () => {
  try {
    // 1. DESCARGAR TODO
    const [users, channels, messages] = await Promise.all([
      chatService.getAllExternalUsers(),
      chatService.getAllChannels(),
      chatService.getAllMessages()
    ]);

    // 2. MAPAS DE ACCESO RÁPIDO
    const userMap = new Map(users.map(u => [u.USERID, u]));
    const channelMap = new Map(channels.map(c => [c.CHANNELID, c.CHANNELNAME]));

    // 3. PROCESAMIENTO JERÁRQUICO
    // Estructura temporal: { userId: { ..., channelsMap: { channelId: { ..., messages: [] } } } }
    const tempReport = {};

    messages.forEach(msg => {
      const userId = msg.REGUSER;
      const channelId = msg.CHANNELID;

      // A. INICIALIZAR USUARIO
      if (!tempReport[userId]) {
        const userInfo = userMap.get(userId) || { USERNAME: 'Desconocido', EMAIL: '?', ALIAS: '?' };
        tempReport[userId] = {
          _id: userId,
          userInfo: {
            name: userInfo.USERNAME,
            email: userInfo.EMAIL,
            alias: userInfo.ALIAS
          },
          totalMessages: 0,
          lastActivity: '',
          channelsMap: {} // Mapa temporal para agrupar canales
        };
      }

      // B. INICIALIZAR CANAL DENTRO DEL USUARIO
      if (!tempReport[userId].channelsMap[channelId]) {
        tempReport[userId].channelsMap[channelId] = {
          channelId: channelId,
          channelName: channelMap.get(channelId) || 'Canal Desconocido',
          messagesCount: 0,
          lastActivity: '',
          messages: [] // Aquí irán los mensajes individuales
        };
      }

      // C. AGREGAR MENSAJE
      const msgDateTime = `${msg.REGDATE} ${msg.REGTIME}`;
      
      const enrichedMsg = {
        msgId: msg.MSGID,
        content: msg.LONGCONTENT,
        date: msg.REGDATE,
        time: msg.REGTIME
      };

      // Push al canal correspondiente
      const channelObj = tempReport[userId].channelsMap[channelId];
      channelObj.messages.push(enrichedMsg);
      channelObj.messagesCount++;
      
      // Actualizar última actividad del CANAL
      if (msgDateTime > channelObj.lastActivity) {
        channelObj.lastActivity = msgDateTime;
      }

      // Actualizar datos del USUARIO (padre)
      tempReport[userId].totalMessages++;
      if (msgDateTime > tempReport[userId].lastActivity) {
        tempReport[userId].lastActivity = msgDateTime;
      }
    });

    // 4. APLANAR MAPAS A ARRAYS PARA LA UI
    // Convertimos channelsMap (objeto) a channels (array)
    const finalReport = Object.values(tempReport).map(user => {
      return {
        ...user,
        // Convertimos el mapa de canales a un array ordenado por actividad reciente
        channels: Object.values(user.channelsMap).sort((a, b) => 
          b.lastActivity.localeCompare(a.lastActivity)
        )
      };
    });

    // Ordenar usuarios por total de mensajes por defecto
    return finalReport.sort((a, b) => b.totalMessages - a.totalMessages);

  } catch (error) {
    console.error("Error generando reporte jerárquico:", error);
    return [];
  }
};