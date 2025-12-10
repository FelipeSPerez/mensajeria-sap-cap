// src/services/reportsService.js
import * as chatService from './chatService';

export const getClientSideUserReport = async () => {
  try {
    const currentUser = JSON.parse(localStorage.getItem("user"));

    if (!currentUser || !currentUser.userid) {
      console.warn("⚠ No hay usuario actual");
      return [];
    }

    const isBoss = currentUser.roleid?.toLowerCase().startsWith("jefe");

    // Obtener **todos** los canales siempre para nombres correctos
    const allChannels = await chatService.getAllChannels();
    const channelMap = new Map(allChannels.map(c => [c.CHANNELID, c.CHANNELNAME]));

    if (isBoss) {
      // ==============================
      // 👑 MODO JEFE: TODOS los mensajes y canales
      // ==============================
      const [users, messages] = await Promise.all([
        chatService.getAllExternalUsers(),
        chatService.getAllMessages()
      ]);

      const userMap = new Map(users.map(u => [u.USERID, u]));

      const tempReport = {};

      messages.forEach(msg => {
        const userId = msg.REGUSER;
        const channelId = msg.CHANNELID;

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
            channelsMap: {}
          };
        }

        if (!tempReport[userId].channelsMap[channelId]) {
          tempReport[userId].channelsMap[channelId] = {
            channelId,
            channelName: channelMap.get(channelId) || 'Canal Desconocido',
            messagesCount: 0,
            lastActivity: '',
            messages: []
          };
        }

        const msgDateTime = `${msg.REGDATE} ${msg.REGTIME}`;
        const enrichedMsg = {
          msgId: msg.MSGID,
          content: msg.LONGCONTENT,
          date: msg.REGDATE,
          time: msg.REGTIME
        };

        const channelObj = tempReport[userId].channelsMap[channelId];
        channelObj.messages.push(enrichedMsg);
        channelObj.messagesCount++;

        if (msgDateTime > channelObj.lastActivity) {
          channelObj.lastActivity = msgDateTime;
        }

        tempReport[userId].totalMessages++;
        if (msgDateTime > tempReport[userId].lastActivity) {
          tempReport[userId].lastActivity = msgDateTime;
        }
      });

      // Convertimos canales a array
      const finalReport = Object.values(tempReport).map(user => ({
        ...user,
        channels: Object.values(user.channelsMap).sort((a, b) =>
          b.lastActivity.localeCompare(a.lastActivity)
        )
      }));

      return finalReport.sort((a, b) => b.totalMessages - a.totalMessages);
    }

    // ==============================
    // 🟢 FLUJO NORMAL: solo canales/mensajes del usuario
    // ==============================
    const [users, userChannelsRaw] = await Promise.all([
      chatService.getAllExternalUsers(),
      chatService.getAllChannels() // obtenemos todos los canales para nombres correctos
    ]);

    // Filtrar los canales a los que pertenece el usuario
    const channelsWithMembers = await Promise.all(
      userChannelsRaw.map(async (ch) => {
        try {
          const members = await chatService.getChannelMembers(ch.CHANNELID);
          return { ...ch, MEMBERS: members || [] };
        } catch (e) {
          return { ...ch, MEMBERS: [] };
        }
      })
    );

    const userChannels = channelsWithMembers.filter(ch =>
      ch.MEMBERS.some(m => m.USERID === currentUser.userid)
    );

    if (userChannels.length === 0) return [];

    const channelMessages = await Promise.all(
      userChannels.map(ch =>
        chatService.getMessagesByChannel(ch.CHANNELID).catch(() => [])
      )
    );

    const messages = channelMessages.flat();
    const userMap = new Map(users.map(u => [u.USERID, u]));
    const tempReport = {};

    messages.forEach(msg => {
      const userId = msg.REGUSER;
      const channelId = msg.CHANNELID;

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
          channelsMap: {}
        };
      }

      if (!tempReport[userId].channelsMap[channelId]) {
        tempReport[userId].channelsMap[channelId] = {
          channelId,
          channelName: channelMap.get(channelId) || 'Canal Desconocido',
          messagesCount: 0,
          lastActivity: '',
          messages: []
        };
      }

      const msgDateTime = `${msg.REGDATE} ${msg.REGTIME}`;
      const enrichedMsg = {
        msgId: msg.MSGID,
        content: msg.LONGCONTENT,
        date: msg.REGDATE,
        time: msg.REGTIME
      };

      const channelObj = tempReport[userId].channelsMap[channelId];
      channelObj.messages.push(enrichedMsg);
      channelObj.messagesCount++;

      if (msgDateTime > channelObj.lastActivity) {
        channelObj.lastActivity = msgDateTime;
      }

      tempReport[userId].totalMessages++;
      if (msgDateTime > tempReport[userId].lastActivity) {
        tempReport[userId].lastActivity = msgDateTime;
      }
    });

    const finalReport = Object.values(tempReport).map(user => ({
      ...user,
      channels: Object.values(user.channelsMap).sort((a, b) =>
        b.lastActivity.localeCompare(a.lastActivity)
      )
    }));

    return finalReport.sort((a, b) => b.totalMessages - a.totalMessages);

  } catch (error) {
    console.error("❌ Error generando reporte jerárquico:", error);
    return [];
  }
};
