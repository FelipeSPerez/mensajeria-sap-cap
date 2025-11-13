import React, { useState } from 'react';
import {
  Dialog,
  Bar,
  Button,
  Title,
  Input,
  TextArea,
  Avatar,
  Label,
  List,
  ListItemStandard 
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
    setSearchTerm('');
    onClose();
  };

  const handleCancel = () => {
    setChannelName('');
    setDescription('');
    setSelectedMembers([]);
    setSearchTerm('');
    onClose();
  };

  const handleItemClick = (e) => {
    const clickedItem = e.detail.item;
    const memberId = clickedItem.dataset.id; 
    
    const isSelected = selectedMembers.includes(memberId);
    if (isSelected) {
      setSelectedMembers(prev => prev.filter(id => id !== memberId));
    } else {
      setSelectedMembers(prev => [...prev, memberId]);
    }
  };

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

          {/* --- REWORK DE LA LISTA DE MIEMBROS --- */}
          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Agregar miembros (opcional)</Label>
            <div className="h-48 overflow-y-auto border border-zinc-700 rounded-md">
              <List
                mode="MultiSelect"
                onItemClick={handleItemClick}
              >
                {filteredMembers.length > 0 ? (
                  filteredMembers.map((member) => (
                    <ListItemStandard
                      key={member.id}
                      data-id={member.id}
                      image={<Avatar size="S" initials={member.initials} />}
                      description={member.name}
                      selected={selectedMembers.includes(member.id)}
                    />
                  ))
                ) : (
                  <ListItemStandard
                    description="No se encontraron miembros."
                  />
                )}
              </List>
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