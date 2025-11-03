// src/components/chat/mockData.js

// Basamos esta estructura en las props de ChannelItem
// y nos inspiramos en tu DB (CHANNELNAME) y tu imagen de UI.

export const ZTCHANNELS = [
  {
    id: 'channel_1', // De ZTCHANNELS.CHANNELID
    channelname: 'Desarrollo General', // De ZTCHANNELS.CHANNELNAME
    lastMessage: '¿Tienes un momento para ha...', // De un ZTMESSAGES.CONTENT
    timestamp: '14:18', // De un ZTMESSAGES.REGTIME
    unreadCount: 4, // De un cálculo en ZTMESSAGES_STATUS
    avatarInitials: 'DE',
  },
  {
    id: 'channel_2',
    channelname: 'Reuniones',
    lastMessage: '@Tú necesito tu ayuda con es...',
    timestamp: '14:23',
    unreadCount: 7,
    avatarInitials: 'RE',
  },
  {
    id: 'channel_3',
    channelname: 'Random',
    lastMessage: 'La reunión será a las 3pm',
    timestamp: '14:09',
    unreadCount: 6,
    avatarInitials: 'RA',
  },
  {
    id: 'channel_4',
    channelname: 'Diseño UI/UX',
    lastMessage: 'Revisen el nuevo mockup por favor.',
    timestamp: 'Ayer',
    unreadCount: 0, // Un canal leído
    avatarInitials: 'DI',
  },
];