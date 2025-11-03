// src/components/chat/CreateChannelModal.jsx

import React, { useState } from 'react';
import {
  Dialog,
  Bar,
  Button,
  Title,
  Input,
  TextArea,
  List,
  StandardListItem,
  Avatar,
  Label
} from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection } from '@ui5/webcomponents-react';

// --- (Placeholder) Lista de miembros que vendría de tu API/Estado ---
const mockMembers = [
  { id: '1', name: 'Ana García', initials: 'AG' },
  { id: '2', name: 'Carlos López', initials: 'CL' },
  { id: '3', name: 'María Rodríguez', initials: 'MR' },
  { id: '4', name: 'Javier Fernández', initials: 'JF' },
];
// ---

const CreateChannelModal = ({ open, onClose }) => {
  // Estado interno para los campos del formulario
  const [channelName, setChannelName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = () => {
    // Aquí iría la lógica para enviar los datos
    console.log('Creando canal:', { channelName, description });
    onClose(); // Cierra el modal
  };

  const handleCancel = () => {
    // Resetea los campos al cerrar
    setChannelName('');
    setDescription('');
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleCancel} // Se activa al presionar 'ESC' o 'X'
      header={<Title>Crear nuevo canal</Title>}
      footer={
        <Bar
          design="Footer"
          endContent={
            <>
              <Button design="Transparent" onClick={handleCancel}>
                Cancelar
              </Button>
              <Button design="Emphasized" onClick={handleCreate}>
                Crear canal
              </Button>
            </>
          }
        />
      }
    >
      {/* Contenido del Modal */}
      {/* Usamos Tailwind para el padding y el espaciado entre elementos */}
      <div className="p-6 space-y-5" style={{ width: '450px' }}>
        <p className="text-zinc-300">
          Crea un nuevo canal para comenzar a chatear con tu equipo.
        </p>

        {/* Formulario */}
        <FlexBox direction={FlexBoxDirection.Column} className="space-y-4">
          
          {/* Nombre del canal */}
          <FlexBox direction={FlexBoxDirection.Column}>
            <Label required>Nombre del canal</Label>
            <Input
              value={channelName}
              onInput={(e) => setChannelName(e.target.value)}
              placeholder="Equipo de desarrollo"
              style={{ width: '100%' }}
            />
          </FlexBox>

          {/* Descripción */}
          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Descripción (opcional)</Label>
            <TextArea
              value={description}
              onInput={(e) => setDescription(e.target.value)}
              placeholder="Descripción del canal..."
              style={{ width: '100%', minHeight: '80px' }}
            />
          </FlexBox>

          {/* Lista de Miembros */}
          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Agregar miembros (opcional)</Label>
            {/* Contenedor con scroll y borde */}
            <div className="h-48 overflow-y-auto border border-zinc-700 rounded-md">
              <List mode="MultiSelect">
                {mockMembers.map((member) => (
                  <StandardListItem
                    key={member.id}
                    image={<Avatar>{member.initials}</Avatar>}
                    description={member.name}
                  />
                ))}
              </List>
            </div>
          </FlexBox>

        </FlexBox>
      </div>
    </Dialog>
  );
};

export default CreateChannelModal;