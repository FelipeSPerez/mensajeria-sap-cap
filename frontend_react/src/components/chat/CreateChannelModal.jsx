// Alternativa más simple con divs y checkboxes nativos
import React, { useState } from 'react';
import {
  Dialog,
  Bar,
  Button,
  Title,
  Input,
  TextArea,
  Avatar,
  Label
} from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection, FlexBoxAlignItems } from '@ui5/webcomponents-react';

const mockMembers = [
  { id: '1', name: 'Ana García', initials: 'AG' },
  { id: '2', name: 'Carlos López', initials: 'CL' },
  { id: '3', name: 'María Rodríguez', initials: 'MR' },
  { id: '4', name: 'Javier Fernández', initials: 'JF' },
];

const CreateChannelModal = ({ open, onClose }) => {
  const [channelName, setChannelName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  
  // --- 1. AÑADIMOS ESTADO PARA LA BÚSQUEDA ---
  const [searchTerm, setSearchTerm] = useState('');

  const handleCreate = () => {
    console.log('Creando canal:', { 
      channelName, 
      description, 
      members: selectedMembers 
    });
    
    setChannelName('');
    setDescription('');
    setSelectedMembers([]);
    setSearchTerm(''); // Limpiar búsqueda al crear
    onClose();
  };

  const handleCancel = () => {
    setChannelName('');
    setDescription('');
    setSelectedMembers([]);
    setSearchTerm(''); // Limpiar búsqueda al cancelar
    onClose();
  };

  const handleMemberToggle = (memberId, isSelected) => {
    setSelectedMembers(prev => 
      isSelected 
        ? [...prev, memberId]
        : prev.filter(id => id !== memberId)
    );
  };

  // --- 2. FILTRAMOS LOS MIEMBROS BASADO EN LA BÚSQUEDA ---
  const filteredMembers = mockMembers.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      header={<Title>Crear nuevo canal</Title>}
      footer={
        <Bar
          design="Footer"
          endContent={
            <>
              <Button design="Transparent" onClick={handleCancel}>
                Cancelar
              </Button>
              <Button 
                design="Emphasized" 
                onClick={handleCreate}
                disabled={!channelName.trim()}
              >
                Crear canal
              </Button>
            </>
          }
        />
      }
    >
      <div className="p-6 space-y-5" style={{ width: '450px' }}>
        <p className="text-zinc-300">
          Crea un nuevo canal para comenzar a chatear con tu equipo.
        </p>

        <FlexBox direction={FlexBoxDirection.Column} className="space-y-4">
          
          <FlexBox direction={FlexBoxDirection.Column}>
            <Label required>Nombre del canal</Label>
            <Input
              value={channelName}
              onInput={(e) => setChannelName(e.target.value)}
              placeholder="Equipo de desarrollo"
              style={{ width: '100%' }}
            />
          </FlexBox>

          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Descripción (opcional)</Label>
            <TextArea
              value={description}
              onInput={(e) => setDescription(e.target.value)}
              placeholder="Descripción del canal..."
              style={{ width: '100%', minHeight: '80px' }}
              growing
              growingMaxLines={5}
            />
          </FlexBox>

          {/* --- 3. AQUÍ VA LA BARRA DE BÚSQUEDA --- */}
          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Buscar miembros</Label>
            <Input
              icon="search"
              placeholder="Buscar por nombre..."
              style={{ width: '100%' }}
              value={searchTerm}
              onInput={(e) => setSearchTerm(e.target.value)}
            />
          </FlexBox>

          {/* --- 4. LISTA DE MIEMBROS (ahora filtrada) --- */}
          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Agregar miembros (opcional)</Label>
            <div className="h-48 overflow-y-auto border border-zinc-700 rounded-md p-2">
              
              {/* 5. USAMOS filteredMembers y mostramos mensaje si no hay resultados */}
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <div 
                    key={member.id} 
                    className="flex items-center p-2 hover:bg-zinc-700 rounded cursor-pointer"
                    onClick={() => handleMemberToggle(
                      member.id, 
                      !selectedMembers.includes(member.id)
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(member.id)}
                      onChange={(e) => handleMemberToggle(member.id, e.target.checked)}
                      className="mr-3 h-4 w-4 rounded border-zinc-600 bg-zinc-700 text-indigo-600 focus:ring-indigo-500"
                    />
                    <Avatar 
                      size="S" 
                      style={{ backgroundColor: '#4f46e5', marginRight: '12px' }}
                    >
                      {member.initials}
                    </Avatar>
                    <span className="text-white">{member.name}</span>
                  </div>
                ))
              ) : (
                <div className="flex justify-center items-center h-full text-zinc-400">
                  No se encontraron miembros.
                </div>
              )}

            </div>
            {selectedMembers.length > 0 && (
              <div className="mt-2 text-sm text-zinc-400">
                {selectedMembers.length} miembro(s) seleccionado(s)
              </div>
            )}
          </FlexBox>

        </FlexBox>
      </div>
    </Dialog>
  );
};

export default CreateChannelModal;