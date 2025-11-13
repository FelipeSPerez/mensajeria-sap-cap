// src/components/chat/ChannelSettingsModal.jsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  Bar,
  Button,
  Title,
  Label,
  Input,
  TextArea,
  Switch,
  List,
  Icon,
  Text
} from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection, FlexBoxJustifyContent, FlexBoxAlignItems } from '@ui5/webcomponents-react';

const ChannelSettingsModal = ({ open, onClose, channelId }) => {
  // --- Estados para los datos del formulario ---
  const [channelName, setChannelName] = useState('');
  const [description, setDescription] = useState('');
  const [hasNotifications, setHasNotifications] = useState(true);
  const [isPrivate, setIsPrivate] = useState(false);
  const [memberCount, setMemberCount] = useState(0);

  // -----------------------------------------------------------------
  // 🔌 AQUÍ SE USA LA API (CARGAR DATOS)
  // -----------------------------------------------------------------
  useEffect(() => {
    if (open && channelId) {
      // (Usamos datos mock por ahora)
      const mockSettings = {
        name: 'Desarrollo General',
        description: 'Canal principal para discusiones del equipo de desarrollo',
        notifications: true,
        private: false,
        members: 4,
      };

      // 2. POBLAR EL ESTADO:
      setChannelName(mockSettings.name);
      setDescription(mockSettings.description);
      setHasNotifications(mockSettings.notifications);
      setIsPrivate(mockSettings.private);
      setMemberCount(mockSettings.members);
    }
  }, [open, channelId]);

  // -----------------------------------------------------------------
  // 🔌 AQUÍ SE USA LA API (GUARDAR DATOS)
  // -----------------------------------------------------------------
  const handleSave = () => {
    const updatedData = {
      name: channelName,
      description: description,
      notifications: hasNotifications,
      private: isPrivate,
    };
    
    console.log('Guardando:', updatedData);
    onClose(); 
  };
  
  // -----------------------------------------------------------------
  // 🔌 AQUÍ SE USA LA API (ELIMINAR)
  // -----------------------------------------------------------------
  const handleDelete = () => {
    if (confirm('¿Estás seguro de que quieres eliminar este canal? Esta acción no se puede deshacer.')) {
      console.log('Eliminando canal:', channelId);
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      header={
        <FlexBox alignItems="Center" className="gap-2">
          <Icon name="settings" />
          <Title>Configuración del canal</Title>
          <Label>({memberCount} miembros)</Label>
        </FlexBox>
      }
      footer={
        <Bar
          design="Footer"
          endContent={
            <>
              <Button design="Transparent" onClick={onClose}>
                Cancelar
              </Button>
              <Button design="Emphasized" onClick={handleSave}>
                Guardar cambios
              </Button>
            </>
          }
        />
      }
    >
      {/* Contenido del Modal (con Tailwind para espaciado) */}
      <div className="p-6 space-y-6" style={{ width: '500px' }}>

        {/* --- Sección de Formulario --- */}
        <FlexBox direction={FlexBoxDirection.Column} className="space-y-4">
          <FlexBox direction={FlexBoxDirection.Column}>
            <Label required>Nombre del canal</Label>
            <Input
              value={channelName}
              onInput={(e) => setChannelName(e.target.value)}
              maxLength={50}
              showClearIcon
            />
            <span className="text-xs text-zinc-400 self-end">
              {channelName.length}/50 caracteres
            </span>
          </FlexBox>

          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Descripción</Label>
            <TextArea
              value={description}
              onInput={(e) => setDescription(e.target.value)}
              maxLength={200}
              style={{ width: '100%', minHeight: '80px' }}
            />
            <span className="text-xs text-zinc-400 self-end">
              {description.length}/200 caracteres
            </span>
          </FlexBox>
        </FlexBox>

        {/* --- Sección de Configuraciones --- */}
        <FlexBox direction={FlexBoxDirection.Column} className="space-y-4">
          <Title level="H5" icon="bell">Configuraciones</Title>
          
          {/* Configuración de Notificaciones */}
          <FlexBox 
            alignItems={FlexBoxAlignItems.Center} 
            justifyContent={FlexBoxJustifyContent.SpaceBetween}
            className="p-3 hover:bg-zinc-800 rounded-lg"
          >
            <FlexBox direction={FlexBoxDirection.Column}>
              <Text style={{ fontWeight: 'bold', marginBottom: '4px' }}>Notificaciones</Text>
              <Text className="text-zinc-400 text-sm">
                Recibir notificaciones de este canal
              </Text>
            </FlexBox>
            <Switch 
              checked={hasNotifications} 
              onChange={() => setHasNotifications(p => !p)} 
            />
          </FlexBox>

          {/* Configuración de Canal Privado */}
          <FlexBox 
            alignItems={FlexBoxAlignItems.Center} 
            justifyContent={FlexBoxJustifyContent.SpaceBetween}
            className="p-3 hover:bg-zinc-800 rounded-lg"
          >
            <FlexBox direction={FlexBoxDirection.Column}>
              <Text style={{ fontWeight: 'bold', marginBottom: '4px' }}>Canal privado</Text>
              <Text className="text-zinc-400 text-sm">
                Solo miembros invitados pueden unirse
              </Text>
            </FlexBox>
            <Switch 
              checked={isPrivate} 
              onChange={() => setIsPrivate(p => !p)} 
            />
          </FlexBox>
        </FlexBox>
        
        {/* --- Sección de Zona de Peligro (Tailwind) --- */}
        <FlexBox direction={FlexBoxDirection.Column} className="space-y-2">
          <Title level="H5" icon="delete">Zona de peligro</Title>
          
          {/* Caja roja de Tailwind */}
          <div className="flex items-center justify-between p-4 rounded-md bg-red-900/20 border border-red-500">
            <FlexBox direction={FlexBoxDirection.Column}>
              <Title level="H6" className="text-red-400">Eliminar canal</Title>
              <Text className="text-zinc-300">Esta acción no se puede deshacer</Text>
            </FlexBox>
            <Button icon="delete" design="Negative" onClick={handleDelete}>
              Eliminar
            </Button>
          </div>
        </FlexBox>

      </div>
    </Dialog>
  );
};

export default ChannelSettingsModal;