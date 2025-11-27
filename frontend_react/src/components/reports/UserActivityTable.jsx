// src/components/reports/UserActivityTable.jsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  // Eliminamos componentes de tabla de UI5 para usar HTML nativo y tener control del colSpan
  Label,
  Input,
  Button,
  Dialog,
  CheckBox,
  Title,
  Icon,
  Bar,
  BusyIndicator
} from '@ui5/webcomponents-react';
import { getClientSideUserReport } from '../../services/reportsService';

// --- CONFIGURACIÓN DE COLUMNAS ---
const USER_COLUMNS = [
  { id: 'name', label: 'Usuario', path: 'userInfo.name' },
  { id: 'email', label: 'Correo', path: 'userInfo.email' },
  { id: 'alias', label: 'Alias', path: 'userInfo.alias' },
  { id: 'total', label: 'Total Msjs', path: 'totalMessages', align: 'center' },
  { id: 'last', label: 'Última Actividad', path: 'lastActivity', align: 'right' },
];

const UserActivityTable = ({ open, onClose }) => {
  // --- ESTADOS ---
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [search, setSearch] = useState('');
  const [sortDesc, setSortDesc] = useState(true);

  // Expandir filas
  const [expandedUsers, setExpandedUsers] = useState({}); // { userId: true }
  const [expandedChannels, setExpandedChannels] = useState({}); // { "userId-channelId": true }

  const [visibleColIds, setVisibleColIds] = useState(['name', 'email', 'alias', 'total', 'last']);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // --- CARGA DE DATOS ---
  useEffect(() => {
    if (open) {
      const load = async () => {
        setLoading(true);
        try {
          const data = await getClientSideUserReport();
          setRawData(data);
        } catch (error) {
          console.error("Error cargando reporte:", error);
        } finally {
          setLoading(false);
        }
      };
      load();
    } else {
        // Reset al cerrar
        setExpandedUsers({});
        setExpandedChannels({});
        setSearch('');
    }
  }, [open]);

  // --- PROCESAMIENTO Y BÚSQUEDA ---
  const processedData = useMemo(() => {
    let result = [...rawData];

    if (search.trim()) {
      const lowerSearch = search.toLowerCase();
      result = result.filter(user => {
        const inUser =
          user.userInfo.name?.toLowerCase().includes(lowerSearch) ||
          user.userInfo.email?.toLowerCase().includes(lowerSearch);
        
        const inChannels = user.channels.some(ch => 
            ch.channelName.toLowerCase().includes(lowerSearch)
        );

        return inUser || inChannels;
      });
    }

    result.sort((a, b) => {
      return sortDesc
        ? b.totalMessages - a.totalMessages
        : a.totalMessages - b.totalMessages;
    });

    return result;
  }, [rawData, search, sortDesc]);

  // --- HANDLERS ---
  const toggleUserRow = (userId) => {
    setExpandedUsers(prev => ({ ...prev, [userId]: !prev[userId] }));
  };

  const toggleChannelRow = (uniqueKey) => {
    setExpandedChannels(prev => ({ ...prev, [uniqueKey]: !prev[uniqueKey] }));
  };

  const handleColumnToggle = (colId) => {
    setVisibleColIds(prev => {
      if (prev.includes(colId)) return prev.filter(id => id !== colId);
      return [...prev, colId];
    });
  };

  const getValue = (obj, path) => path.split('.').reduce((acc, k) => acc && acc[k], obj);

  if (!open) return null;

  // Calculamos cuántas columnas hay en total (Columnas visibles + Columna de flecha)
  const totalColumns = visibleColIds.length + 1;

  return (
    <Dialog
      open={open}
      onAfterClose={onClose}
      headerText="Monitor de Actividad (Jerárquico)"
      className="bg-zinc-900 text-white"
      style={{ width: '95vw', height: '90vh' }}
      footer={
        <Bar
          design="Footer"
          endContent={<Button design="Transparent" onClick={onClose}>Cerrar</Button>}
        />
      }
    >
      <div className="h-full flex flex-col bg-zinc-900 p-2 text-white overflow-hidden">
        
        {/* HEADER TOOLBAR */}
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Icon name="activity-items" style={{ fontSize: '1.5rem', color: '#60a5fa' }} />
            <Title level="H4" style={{ color: 'white' }}>Actividad por Niveles</Title>
          </div>
          <div className="flex gap-2">
            <Input
              icon="search"
              placeholder="Buscar..."
              value={search}
              onInput={(e) => setSearch(e.target.value)}
              style={{ width: '250px' }}
            />
            <Button
              icon="action-settings"
              design="Transparent"
              onClick={() => setIsSettingsOpen(true)}
              tooltip="Configurar columnas"
            />
          </div>
        </div>

        {/* --- TABLA NIVEL 1: USUARIOS (HTML NATIVO) --- */}
        <div className="flex-1 overflow-auto bg-zinc-800 rounded-lg border border-zinc-700 relative">
          {loading ? (
            <div className="flex justify-center items-center h-full absolute inset-0 z-10 bg-zinc-800/80">
              <BusyIndicator active />
            </div>
          ) : (
            <table className="w-full text-sm text-left text-zinc-300 border-collapse relative">
              <thead className="text-xs uppercase bg-zinc-900 text-zinc-400 sticky top-0 z-10 shadow-md">
                <tr>
                  <th className="px-4 py-3 w-12 text-center">#</th>
                  {USER_COLUMNS.filter(c => visibleColIds.includes(c.id)).map(col => (
                    <th 
                        key={col.id} 
                        className={`px-4 py-3 font-semibold ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left'}`}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-700">
                {processedData.map((user) => {
                  const isUserExpanded = !!expandedUsers[user._id];
                  
                  return (
                    <React.Fragment key={user._id}>
                      {/* FILA DE USUARIO */}
                      <tr 
                        className={`hover:bg-zinc-700/50 transition-colors cursor-pointer ${isUserExpanded ? 'bg-zinc-700/30' : ''}`}
                        onClick={() => toggleUserRow(user._id)}
                      >
                        <td className="px-4 py-3 text-center">
                          <Icon 
                            name={isUserExpanded ? "navigation-down-arrow" : "navigation-right-arrow"} 
                            className="text-zinc-400"
                          />
                        </td>
                        {USER_COLUMNS.filter(c => visibleColIds.includes(c.id)).map(col => (
                          <td 
                            key={`${user._id}-${col.id}`} 
                            className={`px-4 py-3 ${col.id === 'total' ? 'font-bold text-white' : ''} ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left'}`}
                          >
                            {getValue(user, col.path)}
                          </td>
                        ))}
                      </tr>

                      {/* --- CONTENEDOR DE EXPANSIÓN (NIVEL 2 Y 3) --- */}
                      {isUserExpanded && (
                        <tr className="bg-zinc-900/50">
                          {/* ✅ AQUÍ ESTÁ EL ARREGLO: colSpan={totalColumns} permite que ocupe TODO el ancho */}
                          <td colSpan={totalColumns} className="p-0 border-b border-zinc-700">
                            
                            <div className="w-full p-4 pl-12 border-l-4 border-blue-500 box-border">
                               
                               <div className="mb-3 text-sm font-semibold text-blue-400 flex items-center gap-2">
                                  <Icon name="group" />
                                  Canales activos de {user.userInfo.name} ({user.channels.length})
                               </div>

                               {/* --- NIVEL 2: TABLA DE CANALES --- */}
                               <div className="overflow-hidden rounded-md border border-zinc-700 bg-zinc-800">
                                 <table className="w-full text-sm text-left text-zinc-300">
                                    <thead className="text-xs uppercase bg-zinc-900 text-zinc-500 border-b border-zinc-700">
                                        <tr>
                                            <th className="px-4 py-2 w-10"></th>
                                            <th className="px-4 py-2">Nombre del Canal</th>
                                            <th className="px-4 py-2 text-center">Mensajes</th>
                                            <th className="px-4 py-2 text-right">Última Actividad</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-700/50">
                                        {user.channels.map(channel => {
                                            const uniqueKey = `${user._id}-${channel.channelId}`;
                                            const isChannelExpanded = !!expandedChannels[uniqueKey];

                                            return (
                                                <React.Fragment key={uniqueKey}>
                                                    {/* Fila del Canal */}
                                                    <tr 
                                                      className="hover:bg-zinc-700/40 cursor-pointer transition-colors"
                                                      onClick={() => toggleChannelRow(uniqueKey)}
                                                    >
                                                        <td className="px-4 py-3 text-center">
                                                          <Icon 
                                                              name={isChannelExpanded ? "navigation-down-arrow" : "navigation-right-arrow"} 
                                                              className="text-blue-400"
                                                          />
                                                        </td>
                                                        <td className="px-4 py-3 font-medium text-white">
                                                            {channel.channelName}
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-blue-600 rounded-full min-w-[24px]">
                                                                {channel.messagesCount}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-right text-zinc-400 font-mono text-xs">
                                                            {channel.lastActivity}
                                                        </td>
                                                    </tr>

                                                    {/* --- NIVEL 3: DETALLE DE MENSAJES --- */}
                                                    {isChannelExpanded && (
                                                        <tr className="bg-black/20 shadow-inner">
                                                            <td colSpan={4} className="p-0">
                                                                <div className="p-3 pl-12 pr-4 border-t border-zinc-700/50">
                                                                    <div className="text-[10px] font-bold text-zinc-500 uppercase mb-2 tracking-wider">Historial de mensajes</div>
                                                                    <table className="w-full text-xs text-left text-zinc-400 border-separate border-spacing-0">
                                                                        <thead>
                                                                            <tr>
                                                                                <th className="py-2 px-2 w-2/3 border-b border-zinc-700/50">Contenido</th>
                                                                                <th className="py-2 px-2 text-right border-b border-zinc-700/50">Hora</th>
                                                                                <th className="py-2 px-2 text-right border-b border-zinc-700/50">Fecha</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {channel.messages.map((msg, idx) => (
                                                                                <tr key={`${uniqueKey}-msg-${idx}`} className="group">
                                                                                    <td className="py-2 px-2 text-zinc-300 font-mono break-all group-hover:bg-white/5 rounded-l transition-colors">
                                                                                        {msg.content}
                                                                                    </td>
                                                                                    <td className="py-2 px-2 text-right group-hover:bg-white/5 transition-colors">{msg.time}</td>
                                                                                    <td className="py-2 px-2 text-right group-hover:bg-white/5 rounded-r transition-colors">{msg.date}</td>
                                                                                </tr>
                                                                            ))}
                                                                            {channel.messages.length === 0 && (
                                                                                <tr>
                                                                                    <td colSpan={3} className="py-4 text-center italic text-zinc-600">Sin mensajes registrados</td>
                                                                                </tr>
                                                                            )}
                                                                        </tbody>
                                                                    </table>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </React.Fragment>
                                            );
                                        })}
                                    </tbody>
                                 </table>
                               </div>

                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* SETTINGS DIALOG */}
        <Dialog open={isSettingsOpen} onAfterClose={() => setIsSettingsOpen(false)} headerText="Columnas">
          <div className="p-4 flex flex-col gap-3 min-w-[250px]">
            {USER_COLUMNS.map(col => (
              <CheckBox
                key={col.id}
                text={col.label}
                checked={visibleColIds.includes(col.id)}
                onChange={() => handleColumnToggle(col.id)}
              />
            ))}
            <Button onClick={() => setIsSettingsOpen(false)} design="Emphasized">Listo</Button>
          </div>
        </Dialog>

      </div>
    </Dialog>
  );
};

export default UserActivityTable;