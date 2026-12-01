import React, { useState, useEffect } from 'react';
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
import { useChat } from '../../context/ChatContext';
import { useToast } from "../../context/ToastContext";
import { errorMessage } from "../../services/chatService";
import { getUserProfilePic } from '../../services/chatService';

const CreateChannelModal = ({ open, onClose }) => {
  const { users, currentUserId, createChannel } = useChat();
  const showToast = useToast();
  
  const [channelName, setChannelName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [profilePics, setProfilePics] = useState({});

  const handleCreate = async () => {
    try {
      setLoading(true);
      
      await createChannel(channelName, description, selectedMembers);
      
      // Limpiar formulario
      setChannelName('');
      setDescription('');
      setSelectedMembers([]);
      setSearchTerm('');
      
      showToast("Canal creado");
      onClose();
    } catch (err) {
      showToast(errorMessage(err, "No se pudo crear el canal"));
    } finally {
      setLoading(false);
    }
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

  // Filtrar usuarios reales por USERNAME (excluir usuario actual)
  const filteredMembers = users
    .filter(user => user.USERID !== currentUserId)
    .filter(user =>
      user.USERNAME.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .map(user => ({
      id: user.USERID,
      name: user.USERNAME,
      alias: user.ALIAS,
      initials: user.USERNAME.substring(0, 2).toUpperCase()
    }));

  // Cargar fotos de perfil cuando abre el modal
  useEffect(() => {
    if (open && users.length > 0) {
      const loadProfilePics = async () => {
        const pics = {};
        await Promise.all(
          users
            .filter(user => user.USERID !== currentUserId)
            .map(async (user) => {
              const picUrl = await getUserProfilePic(user.USERID);
              if (picUrl) pics[user.USERID] = picUrl;
            })
        );
        setProfilePics(pics);
      };
      loadProfilePics();
    }
  }, [open, users, currentUserId]);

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
                disabled={!channelName.trim() || loading}
              >
                {loading ? 'Creando...' : 'Crear canal'}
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
                      image={
                        <Avatar 
                          size="S" 
                          initials={member.initials}
                          icon={profilePics[member.id] ? undefined : "person-placeholder"}
                        >
                          {profilePics[member.id] && (
                            <img src={profilePics[member.id]} alt={member.name} />
                          )}
                        </Avatar>
                      }
                      description={member.name}
                      additionalText={`@${member.alias}`}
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
              <div className="mt-3 space-y-2">
                <div className="text-sm font-medium text-zinc-300">
                  {selectedMembers.length} miembro(s) seleccionado(s):
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedMembers.map(memberId => {
                    const member = users.find(u => u.USERID === memberId);
                    return member ? (
                      <div
                        key={memberId}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-600 bg-opacity-20 border border-blue-500 rounded-full text-xs text-blue-300"
                      >
                        <Avatar 
                          size="XS" 
                          initials={member.USERNAME.substring(0, 2).toUpperCase()}
                          icon={profilePics[memberId] ? undefined : "person-placeholder"}
                        >
                          {profilePics[memberId] && (
                            <img src={profilePics[memberId]} alt={member.USERNAME} />
                          )}
                        </Avatar>
                        <span>{member.USERNAME}</span>
                        <button
                          onClick={() => setSelectedMembers(prev => prev.filter(id => id !== memberId))}
                          className="ml-1 hover:text-red-400 transition-colors"
                          aria-label="Remover"
                        >
                          ×
                        </button>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </FlexBox>

        </FlexBox>
      </div>
    </Dialog>
  );
};

export default CreateChannelModal;