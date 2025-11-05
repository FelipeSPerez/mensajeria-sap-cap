import React, { useState, useEffect } from 'react';
import {
  Dialog,
  Bar,
  Button,
  Title,
  Input,
  Avatar,
  Icon,
  Label,
  SegmentedButton,
  SegmentedButtonItem,
  List, // <-- 1. Importa List
  ListItemStandard // <-- 2. Importa ListItemStandard
  // 'Text' ya no es necesario para la lista
} from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection, FlexBoxJustifyContent, FlexBoxAlignItems } from '@ui5/webcomponents-react';

// --- Datos Mock ---
const mockData = {
  name: 'Desarrollo General',
  members: [
    { id: 'u1', name: 'Tú', avatar: null, initials: 'TÚ' },
    { id: 'u2', name: 'Ana García', avatar: null, initials: 'AG' },
    { id: 'u3', name: 'Carlos López', avatar: null, initials: 'CL' },
    { id: 'u4', name: 'María Rodríguez', avatar: null, initials: 'MR' },
  ]
};

const ViewMembersModal = ({ open, onClose, channelId }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('miembros');
  const [members, setMembers] = useState([]);
  const [channelName, setChannelName] = useState('');

  useEffect(() => {
    if (open && channelId) {
      setMembers(mockData.members);
      setChannelName(mockData.name);
    }
  }, [open, channelId]);

  const filteredMembers = members.filter(m =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLeaveChannel = () => {
    if (confirm('¿Seguro que quieres salir de este canal?')) {
      console.log('Saliendo del canal...');
      onClose();
    }
  };
  
  const handleRemoveMember = (e, memberId) => {
    e.stopPropagation(); 
    if (memberId === 'u1') return;
    if (confirm('¿Seguro que quieres eliminar a este miembro?')) {
      console.log('Eliminando miembro:', memberId);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      header={
        <Bar
          design="Header"
          startContent={
            <FlexBox alignItems="Center" className="gap-2">
              <Icon name="group" />
              <Title>Miembros de {channelName}</Title>
              <Label>({members.length} miembros)</Label>
            </FlexBox>
          }
          endContent={
            <Button
              icon="decline"
              design="Transparent"
              onClick={onClose}
              tooltip="Cerrar"
            />
          }
        />
      }
      footer={
        <div className="flex justify-center w-full p-2">
          <Button 
            icon="log" 
            design="Negative" 
            className="w-full"
            onClick={handleLeaveChannel}
          >
            Salir del canal
          </Button>
        </div>
      }
    >
      <div className="p-6 space-y-4" style={{ width: '450px' }}>
        <p className="text-zinc-300 text-sm">
          Gestiona los miembros del canal. Puedes agregar nuevos miembros, remover usuarios existentes o salir del canal.
        </p>
        
        <Input
          icon="search"
          placeholder="Buscar usuarios..."
          style={{ width: '100%' }}
          value={searchTerm}
          onInput={(e) => setSearchTerm(e.target.value)}
        />
        
        <SegmentedButton className="w-full">
          <SegmentedButtonItem 
            pressed={activeTab === 'miembros'} 
            onClick={() => setActiveTab('miembros')}
          >
            Miembros ({members.length})
          </SegmentedButtonItem>
          <SegmentedButtonItem 
            icon="add-employee" 
            pressed={activeTab === 'agregar'} 
            onClick={() => setActiveTab('agregar')}
          >
            Agregar
          </SegmentedButtonItem>
        </SegmentedButton>

        {/* --- 3. REWORK DE LA LISTA DE MIEMBROS --- */}
        <div className="h-64 overflow-y-auto">
          {activeTab === 'miembros' ? (
            <List mode="None">
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <ListItemStandard
                    key={member.id}
                    // Usamos la prop 'image' y 'initials' para el Avatar
                    image={<Avatar size="S" initials={member.initials} />}
                    // Usamos 'description' para el nombre
                    description={member.name}
                    // Usamos 'additionalText' para la etiqueta "(Tú)"
                    additionalText={member.id === 'u1' ? '(Tú)' : undefined}
                  >
                    {/* Botón de eliminar (solo para otros miembros) */}
                    {member.id !== 'u1' && (
                      <Button
                        slot="endContent" // <-- Importante para la alineación
                        icon="delete"
                        design="Transparent"
                        style={{ color: '#ef4444' }} // Estilo directo para el rojo
                        onClick={(e) => handleRemoveMember(e, member.id)}
                        tooltip="Eliminar miembro"
                      />
                    )}
                  </ListItemStandard>
                ))
              ) : (
                <ListItemStandard
                  description="No se encontraron miembros."
                />
              )}
            </List>
          ) : (
            // Placeholder para la pestaña "Agregar"
            <div className="flex flex-col justify-center items-center h-full text-zinc-400 py-8 bg-zinc-800 rounded-lg">
              <Icon name="add-employee" size="L" />
              <span className="mt-2">Funcionalidad para agregar miembros</span>
              <span className="text-sm mt-1">(Próximamente)</span>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
};

export default ViewMembersModal;