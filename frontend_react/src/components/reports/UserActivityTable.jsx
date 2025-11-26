
import React, { useState, useEffect, useMemo } from 'react';
import {
	Table,
	TableHeaderRow, 
	TableHeaderCell, 
	TableCell,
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
import { getClientSideUserReport } from '../../services/reportsService'; // Asegúrate de que la ruta sea correcta

// --- CONFIGURACIÓN DE COLUMNAS ---
const COLUMNS_CONFIG = [
	{ id: 'name', label: 'Usuario', path: 'userInfo.name', width: '200px' },
	{ id: 'email', label: 'Correo', path: 'userInfo.email', width: '200px' },
	{ id: 'alias', label: 'Alias', path: 'userInfo.alias', width: '100px' },
	{ id: 'total', label: 'Total Msjs', path: 'totalMessages', width: '100px' },
	{ id: 'last', label: 'Última Actividad', path: 'lastActivity', width: '150px' },
];

const UserActivityTable = () => {
	// --- ESTADOS ---
	const [rawData, setRawData] = useState([]); // Datos originales
	const [loading, setLoading] = useState(true);

	// Filtros y Orden
	const [search, setSearch] = useState('');
	const [sortDesc, setSortDesc] = useState(true); // true = Mayor a menor (Más mensajes primero)

	// Visualización
	const [visibleColIds, setVisibleColIds] = useState(['name', 'email', 'total', 'last']); // Columnas visibles por defecto
	const [expandedRows, setExpandedRows] = useState({}); // Mapa de filas expandidas { userId: true }
	const [isSettingsOpen, setIsSettingsOpen] = useState(false);

	// --- 1. CARGA DE DATOS ---
	useEffect(() => {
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
	}, []);

	// --- 2. PROCESAMIENTO (Filtros y Orden en tiempo real) ---
	const processedData = useMemo(() => {
		let result = [...rawData];

		// A. Búsqueda Global
		if (search.trim()) {
			const lowerSearch = search.toLowerCase();
			result = result.filter(row => {
				const inUser =
					row.userInfo.name?.toLowerCase().includes(lowerSearch) ||
					row.userInfo.email?.toLowerCase().includes(lowerSearch);

				const inChannel = row.subRows.some(msg =>
					msg.channelName.toLowerCase().includes(lowerSearch)
				);

				return inUser || inChannel;
			});
		}

		// B. Ordenamiento (Por Total de Mensajes)
		result.sort((a, b) => {
			return sortDesc
				? b.totalMessages - a.totalMessages
				: a.totalMessages - b.totalMessages;
		});

		return result;
	}, [rawData, search, sortDesc]);

	// --- HANDLERS ---
	const toggleRow = (id) => {
		setExpandedRows(prev => ({
			...prev,
			[id]: !prev[id] // Invierte el estado
		}));
	};

	const handleColumnToggle = (colId) => {
		setVisibleColIds(prev => {
			if (prev.includes(colId)) return prev.filter(id => id !== colId);
			return [...prev, colId];
		});
	};

	// Helper para leer datos anidados (ej: "userInfo.name")
	const getValue = (obj, path) => path.split('.').reduce((acc, k) => acc && acc[k], obj);

	return (
		<div className="h-full flex flex-col bg-zinc-900 p-4 rounded-lg text-white overflow-hidden">

			{/* --- ENCABEZADO Y HERRAMIENTAS --- */}
			<div className="flex justify-between items-center mb-4 flex-shrink-0">
				<div className="flex items-center gap-2">
					<Icon name="table-view" style={{ fontSize: '1.5rem', color: '#60a5fa' }} />
					<Title level="H3" style={{ color: 'white' }}>Monitor de Actividad</Title>
				</div>

				<div className="flex gap-2">
					<Input
						icon="search"
						placeholder="Buscar usuario o canal..."
						value={search}
						onInput={(e) => setSearch(e.target.value)}
						style={{ width: '300px' }}
					/>

					<Button
						icon={sortDesc ? "sort-descending" : "sort-ascending"}
						design="Transparent"
						onClick={() => setSortDesc(!sortDesc)}
						tooltip="Ordenar por cantidad de mensajes"
					/>

					<Button
						icon="action-settings"
						design="Transparent"
						onClick={() => setIsSettingsOpen(true)}
						tooltip="Configurar columnas"
					/>
				</div>
			</div>

			{/* --- TABLA --- */}
      <div className="flex-1 overflow-auto bg-zinc-800 rounded-lg border border-zinc-700">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <BusyIndicator active />
          </div>
        ) : (
          <Table
            // EN V2 SE USA 'headerRow' EN LUGAR DE 'columns'
            headerRow={
              <TableHeaderRow sticky>
                {/* Columna de Flecha (Expandir) */}
                <TableHeaderCell key="expand" style={{ width: '50px' }} />
                
                {/* Columnas Dinámicas */}
                {COLUMNS_CONFIG.filter(c => visibleColIds.includes(c.id)).map(col => (
                  <TableHeaderCell key={col.id} style={{ width: col.width }}>
                    <Label>{col.label}</Label>
                  </TableHeaderCell>
                ))}
              </TableHeaderRow>
            }
          >
            {processedData.map((row) => {
              const isExpanded = !!expandedRows[row._id];
              
              return (
                <React.Fragment key={row._id}>
                  {/* 1. FILA PADRE (Usuario) */}
                  {/* ... (El resto del contenido de las filas se mantiene igual) ... */}
                  <TableRow type="Active" onClick={() => toggleRow(row._id)}>
                    <TableCell>
                      <Icon 
                        name={isExpanded ? "navigation-down-arrow" : "navigation-right-arrow"} 
                        style={{ cursor: 'pointer', color: '#9ca3af' }} 
                      />
                    </TableCell>

                    {COLUMNS_CONFIG.filter(c => visibleColIds.includes(c.id)).map(col => (
                      <TableCell key={`${row._id}-${col.id}`}>
                        <Label style={{ fontWeight: col.id === 'total' ? 'bold' : 'normal' }}>
                          {getValue(row, col.path)}
                        </Label>
                      </TableCell>
                    ))}
                  </TableRow>

                  {/* 2. FILA HIJA (Detalles - Tabla Anidada) */}
                  {isExpanded && (
                    <TableRow>
                      <TableCell colSpan={visibleColIds.length + 1} style={{ padding: 0 }}>
                        <div className="bg-zinc-900/50 p-4 border-l-4 border-blue-500 inner-table-container">
                          <div className="mb-2 text-xs text-blue-300 font-bold uppercase tracking-wider">
                            Historial de Mensajes ({row.subRows.length})
                          </div>
                          <table className="w-full text-sm text-left">
                            <thead className="text-zinc-500 border-b border-zinc-700">
                              <tr>
                                <th className="py-2 px-2">Canal</th>
                                <th className="py-2 px-2">Mensaje</th>
                                <th className="py-2 px-2 text-right">Fecha y Hora</th>
                              </tr>
                            </thead>
                            <tbody className="text-zinc-300">
                              {row.subRows.map((msg) => (
                                <tr key={msg.msgId} className="border-b border-zinc-800/50 hover:bg-zinc-800 transition-colors">
                                  <td className="py-2 px-2 font-medium text-blue-400">
                                    {msg.channelName}
                                  </td>
                                  <td className="py-2 px-2 max-w-md truncate" title={msg.content}>
                                    {msg.content}
                                  </td>
                                  <td className="py-2 px-2 text-right text-zinc-500 font-mono text-xs">
                                    {msg.date} <span className="text-zinc-600">|</span> {msg.time}
                                  </td>
                                </tr>
                              ))}
                              {row.subRows.length === 0 && (
                                <tr>
                                  <td colSpan={3} className="py-4 text-center text-zinc-600 italic">
                                    Sin actividad registrada recientemente.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })}
          </Table>
        )}
      </div>

			{/* --- DIÁLOGO DE CONFIGURACIÓN DE COLUMNAS --- */}
			<Dialog
				open={isSettingsOpen}
				onClose={() => setIsSettingsOpen(false)}
				header={<Title>Personalizar Vista</Title>}
				footer={
					<Bar
						design="Footer"
						endContent={<Button onClick={() => setIsSettingsOpen(false)}>Cerrar</Button>}
					/>
				}
			>
				<div className="p-4 min-w-[300px] flex flex-col gap-3">
					<Label>Selecciona las columnas a mostrar:</Label>
					{COLUMNS_CONFIG.map(col => (
						<CheckBox
							key={col.id}
							text={col.label}
							checked={visibleColIds.includes(col.id)}
							onChange={(e) => handleColumnToggle(col.id)}
						/>
					))}
				</div>
			</Dialog>
		</div>
	);
};

export default UserActivityTable;