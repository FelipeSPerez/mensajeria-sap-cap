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
export const ZTMESSAGES = [
  // Mensajes para el grupo (u-001, u-002, u-003) -> ch-01
  { MSGID: 3, LONGCONTENT: '¿Alguien más va a unirse?', REGUSER: 'u-002', REGTIME: '14:11' },
  { MSGID: 4, LONGCONTENT: 'Perfecto, gracias', REGUSER: 'u-001', REGTIME: '14:12' },
  { MSGID: 5, LONGCONTENT: 'Nos vemos a esa hora.', REGUSER: 'u-002', REGTIME: '14:13' },
  { MSGID: 7, LONGCONTENT: '@Tú necesito tu ayuda con es...', REGUSER: 'u-003', REGTIME: '14:23' },
  { MSGID: 8, LONGCONTENT: 'Revisen el nuevo mockup por favor.', REGUSER: 'u-003', REGTIME: 'Ayer' },

  // Mensajes para el grupo (u-001, u-003) -> ch-02 y ch-04
  { MSGID: 2, LONGCONTENT: 'Ok, enterado.', REGUSER: 'u-001', REGTIME: '14:10' },
  { MSGID: 9, LONGCONTENT: 'Aquí está el Figma', REGUSER: 'u-003', REGTIME: '10:00' },
  { MSGID: 10, LONGCONTENT: '¡Me encanta!', REGUSER: 'u-001', REGTIME: '10:05' },

  // Mensajes para el grupo (u-002) -> ch-03
  { MSGID: 1, LONGCONTENT: 'La reunión será a las 3pm', REGUSER: 'u-002', REGTIME: '14:09' },
  
  // Mensajes para el grupo (u-001) -> ch-05 (Sin mensajes)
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