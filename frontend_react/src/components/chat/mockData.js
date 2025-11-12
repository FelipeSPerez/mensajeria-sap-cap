// src/context/mockData.jsx

export const ZTUSERS = [
  { USERID: 'u-001', UserName: 'Tú' },
  { USERID: 'u-002', UserName: 'Random' },
  { USERID: 'u-003', UserName: 'Ana' },
];

export const ZTCHANNELS = [
  { CHANNELID: 'ch-01', CHANNELNAME: 'Desarrollo General' }, // Grupo: u-001, u-002, u-003
  { CHANNELID: 'ch-02', CHANNELNAME: 'Reuniones' }, // Grupo: u-001, u-003
  { CHANNELID: 'ch-03', CHANNELNAME: 'Random' }, // Grupo: u-002 (Solo 1 miembro)
  { CHANNELID: 'ch-04', CHANNELNAME: 'Diseño UI/UX' }, // Grupo: u-001, u-003 (¡Repetido!)
  { CHANNELID: 'ch-05', CHANNELNAME: 'Deployments' }, // Grupo: u-001 (Solo 1 miembro)
];

export const ZTCHANNELS_USERS = [
  { CEDHID: 1, CHANNELID: 'ch-01', USERID: 'u-001' },
  { CEDHID: 2, CHANNELID: 'ch-01', USERID: 'u-002' },
  { CEDHID: 3, CHANNELID: 'ch-01', USERID: 'u-003' },
  { CEDHID: 4, CHANNELID: 'ch-02', USERID: 'u-001' },
  { CEDHID: 5, CHANNELID: 'ch-02', USERID: 'u-003' },
  { CEDHID: 6, CHANNELID: 'ch-03', USERID: 'u-002' },
  { CEDHID: 7, CHANNELID: 'ch-04', USERID: 'u-001' },
  { CEDHID: 8, CHANNELID: 'ch-04', USERID: 'u-003' },
  { CEDHID: 9, CHANNELID: 'ch-05', USERID: 'u-001' },
];

// --- Tabla de Mensajes (SIN CHANNELID) ---
// src/components/chat/mockData.jsx
// (Tus otras tablas ZTUSERS, ZTCHANNELS, etc. van aquí)

export const ZTMESSAGES = [
  // ch-03: Random
  { 
    MSGID: 1, 
    CHANNELID: 'ch-03', 
    TITLE: 'Próxima reunión', 
    CONTENT: 'La reunión será a las 3pm', 
    LONGCONTENT: 'La reunión será a las 3pm', 
    REGDATE: '2025-11-03', 
    REGTIME: '14:09', 
    REGUSER: 'u-002', 
    MODUSER: null, 
    MODDATE: null, 
    MODTIME: null, 
    ACTIVED: true, 
    DELETED: false 
  },
  
  // ch-02: Reuniones
  { 
    MSGID: 2, 
    CHANNELID: 'ch-02', 
    TITLE: null, 
    CONTENT: 'Ok, enterado.', 
    LONGCONTENT: 'Ok, enterado.', 
    REGDATE: '2025-11-03', 
    REGTIME: '11:10', 
    REGUSER: 'u-001', 
    MODUSER: null, 
    MODDATE: null, 
    MODTIME: null, 
    ACTIVED: true, 
    DELETED: false 
  },

  // ch-01: Desarrollo General
  { 
    MSGID: 3, 
    CHANNELID: 'ch-01', 
    TITLE: null, 
    CONTENT: '¿Alguien más va a unirse?', 
    LONGCONTENT: '¿Alguien más va a unirse?', 
    REGDATE: '2025-11-02', 
    REGTIME: '14:11', 
    REGUSER: 'u-002', 
    MODUSER: null, 
    MODDATE: null, 
    MODTIME: null, 
    ACTIVED: true, 
    DELETED: false 
  },
  { 
    MSGID: 4, 
    CHANNELID: 'ch-01', 
    TITLE: null, 
    CONTENT: 'Perfecto, gracias', 
    LONGCONTENT: 'Perfecto, gracias', 
    REGDATE: '2025-11-02', 
    REGTIME: '14:12', 
    REGUSER: 'u-001', 
    MODUSER: 'u-001', // <-- Mensaje editado (ejemplo)
    MODDATE: '2025-11-02', 
    MODTIME: '14:13', 
    ACTIVED: true, 
    DELETED: false 
  },
  { 
    MSGID: 5, 
    CHANNELID: 'ch-01', 
    TITLE: null, 
    CONTENT: 'Nos vemos a esa hora.', 
    LONGCONTENT: 'Nos vemos a esa hora.', 
    REGDATE: '2025-11-02', 
    REGTIME: '14:13', 
    REGUSER: 'u-002', 
    MODUSER: null, 
    MODDATE: null, 
    MODTIME: null, 
    ACTIVED: true, 
    DELETED: false 
  },
  { 
    MSGID: 7, 
    CHANNELID: 'ch-01', 
    TITLE: 'Ayuda Urgente', 
    CONTENT: '@Tú necesito tu ayuda con es...', 
    LONGCONTENT: '@Tú necesito tu ayuda con este bug de producción.', 
    REGDATE: '2025-11-03', 
    REGTIME: '11:23', 
    REGUSER: 'u-003', 
    MODUSER: null, 
    MODDATE: null, 
    MODTIME: null, 
    ACTIVED: true, 
    DELETED: false 
  },
  { 
    MSGID: 8, 
    CHANNELID: 'ch-01', 
    TITLE: 'Revisión de Mockup', 
    CONTENT: 'Revisen el nuevo mockup por fa...', 
    LONGCONTENT: 'Revisen el nuevo mockup por favor.', 
    REGDATE: '2025-11-02', 
    REGTIME: '18:30', 
    REGUSER: 'u-003', 
    MODUSER: null, 
    MODDATE: null, 
    MODTIME: null, 
    ACTIVED: true, 
    DELETED: false 
  },

  // ch-04: Diseño UI/UX
  { 
    MSGID: 9, 
    CHANNELID: 'ch-04', 
    TITLE: 'Nuevo Prototipo', 
    CONTENT: 'Aquí está el Figma', 
    LONGCONTENT: 'Aquí está el Figma', 
    REGDATE: '2025-11-01', 
    REGTIME: '10:00', 
    REGUSER: 'u-003', 
    MODUSER: 'u-003', 
    MODDATE: '2025-11-11', 
    MODTIME: '20:45', 
    ACTIVED: true, 
    DELETED: false 
  },
  { 
    MSGID: 10, 
    CHANNELID: 'ch-04', 
    TITLE: null, 
    CONTENT: '¡Me encanta!', 
    LONGCONTENT: '¡Me encanta!', 
    REGDATE: '2025-11-01', 
    REGTIME: '10:05', 
    REGUSER: 'u-001', 
    MODUSER: 'u-001', 
    MODDATE: '2025-11-11', 
    MODTIME: '20:45', 
    ACTIVED: true, 
    DELETED: false 
  },
];
// --- Tabla de Relación Mensajes-Usuarios (ESTA ES LA CLAVE) ---
export const ZTMESSAGES_USERS = [
  // MSGID 1 (Grupo: u-002)
  { MSGID: 1, USERID: 'u-002' },
  // MSGID 2 (Grupo: u-001, u-003)
  { MSGID: 2, USERID: 'u-001' }, { MSGID: 2, USERID: 'u-003' },
  // MSGID 3 (Grupo: u-001, u-002, u-003)
  { MSGID: 3, USERID: 'u-001' }, { MSGID: 3, USERID: 'u-002' }, { MSGID: 3, USERID: 'u-003' },
  // MSGID 4 (Grupo: u-001, u-002, u-003)
  { MSGID: 4, USERID: 'u-001' }, { MSGID: 4, USERID: 'u-002' }, { MSGID: 4, USERID: 'u-003' },
  // MSGID 5 (Grupo: u-001, u-002, u-003)
  { MSGID: 5, USERID: 'u-001' }, { MSGID: 5, USERID: 'u-002' }, { MSGID: 5, USERID: 'u-003' },
  // MSGID 7 (Grupo: u-001, u-002, u-003)
  { MSGID: 7, USERID: 'u-001' }, { MSGID: 7, USERID: 'u-002' }, { MSGID: 7, USERID: 'u-003' },
  // MSGID 8 (Grupo: u-001, u-002, u-003)
  { MSGID: 8, USERID: 'u-001' }, { MSGID: 8, USERID: 'u-002' }, { MSGID: 8, USERID: 'u-003' },
  // MSGID 9 (Grupo: u-001, u-003)
  { MSGID: 9, USERID: 'u-001' }, { MSGID: 9, USERID: 'u-003' },
  // MSGID 10 (Grupo: u-001, u-003)
  { MSGID: 10, USERID: 'u-001' }, { MSGID: 10, USERID: 'u-003' },
];

// --- Tabla de Estado (SIN CAMBIOS) ---
export const ZTMESSAGES_STATUS = [
  { MSGID: 1, USERID: 'u-001', STATUSID: 'READ' }, // u-001 no está en el grupo de MSGID 1, así que esto no importa
  { MSGID: 2, USERID: 'u-001', STATUSID: 'READ' }, // Leído ch-02
  { MSGID: 3, USERID: 'u-001', STATUSID: 'READ' }, // Leído ch-01
  { MSGID: 4, USERID: 'u-001', STATUSID: 'READ' }, // Leído ch-01
  { MSGID: 9, USERID: 'u-001', STATUSID: 'READ' }, // Leído ch-04
];