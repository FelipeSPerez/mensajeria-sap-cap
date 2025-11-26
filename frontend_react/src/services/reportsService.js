import * as chatService from './chatService';

export const getClientSideUserReport = async () => {
  try {
    // 1. 📥 DESCARGAR TODO (En paralelo para mayor velocidad)
    const [users, channels, messages] = await Promise.all([
      chatService.getAllExternalUsers(), // Trae todos los usuarios
      chatService.getAllChannels(),      // Trae todos los canales
      chatService.getAllMessages()       // Trae todos los mensajes
    ]);

    // 2. ⚡ OPTIMIZACIÓN: Crear Mapas para búsqueda rápida (O(1))
    // Convertimos arrays a objetos: { 'u-001': { ...datos... } }
    const userMap = new Map(users.map(u => [u.USERID, u]));
    const channelMap = new Map(channels.map(c => [c.CHANNELID, c.CHANNELNAME]));

    // 3. 🔄 PROCESAMIENTO Y AGRUPACIÓN
    // Aquí construimos la estructura jerárquica manualmente
    const reportMap = {};

    messages.forEach(msg => {
      const userId = msg.REGUSER;
      
      // Si es la primera vez que vemos a este usuario, inicializamos su entrada
      if (!reportMap[userId]) {
        const userInfo = userMap.get(userId) || { USERNAME: 'Desconocido', EMAIL: '?', ALIAS: '?' };
        
        reportMap[userId] = {
          _id: userId,
          userInfo: {
            name: userInfo.USERNAME,
            email: userInfo.EMAIL,
            alias: userInfo.ALIAS
          },
          totalMessages: 0,
          lastActivity: '', // Se actualizará luego
          subRows: [] // Aquí irán los mensajes anidados
        };
      }

      // Enriquecer el mensaje con el nombre del canal
      const enrichedMsg = {
        msgId: msg.MSGID,
        content: msg.LONGCONTENT,
        date: msg.REGDATE,
        time: msg.REGTIME,
        channelName: channelMap.get(msg.CHANNELID) || 'Canal Borrado'
      };

      // Agregar mensaje y actualizar contadores
      reportMap[userId].subRows.push(enrichedMsg);
      reportMap[userId].totalMessages++;

      // Calcular última actividad (comparación simple de strings fecha)
      const msgDateTime = `${msg.REGDATE} ${msg.REGTIME}`;
      if (msgDateTime > reportMap[userId].lastActivity) {
        reportMap[userId].lastActivity = msgDateTime;
      }
    });

    // 4. Convertir Mapa a Array para que la Tabla lo pueda leer
    return Object.values(reportMap);

  } catch (error) {
    console.error("Error generando reporte local:", error);
    return [];
  }
};