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
  Icon,
  Text
} from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection, FlexBoxJustifyContent, FlexBoxAlignItems } from '@ui5/webcomponents-react';
import { useChat } from '../../context/ChatContext'; // 1. Importar el contexto

const ChannelSettingsModal = ({ open, onClose, channelId }) => {
  // 2. Traer los datos reales y las funciones del contexto
  const { channelsForSidebar, updateChannelDetails, deleteChannel } = useChat();

  // --- Estados del formulario ---
  const [channelName, setChannelName] = useState('');
  const [description, setDescription] = useState('');
  const [hasNotifications, setHasNotifications] = useState(true);
  const [isPrivate, setIsPrivate] = useState(false);
  const [memberCount, setMemberCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // -----------------------------------------------------------------
  // 🔌 CARGAR DATOS REALES
  // -----------------------------------------------------------------
  useEffect(() => {
    if (open && channelId) {
      // Buscamos el canal en la lista que ya tiene el ChatContext
      // (Así obtenemos el nombre real, descripción real y conteo de miembros real)
      const currentChannel = channelsForSidebar.find(c => c.id === channelId);

      if (currentChannel) {
        setChannelName(currentChannel.channelname || '');
        setDescription(currentChannel.description || '');
        setMemberCount(currentChannel.memberCount || 0); // <-- Dato real de usuarios
      }
    }
  }, [open, channelId, channelsForSidebar]);

  // -----------------------------------------------------------------
  // 🔌 GUARDAR (UPDATE)
  // -----------------------------------------------------------------
  const handleSave = async () => {
    if (!channelName.trim()) {
      alert("El nombre del canal es obligatorio.");
      return;
    }

    try {
      setLoading(true);
      // Llamamos a la función real del contexto
      await updateChannelDetails(channelId, channelName, description);
      // (Notificaciones y Privado se guardan aquí si tu backend lo soportara)
      
      console.log('Canal actualizado exitosamente');
      onClose(); 
    } catch (error) {
      console.error('Error al actualizar el canal:', error);
      alert("Error al actualizar el canal.");
    } finally {
      setLoading(false);
    }
  };
  
  // -----------------------------------------------------------------
  // 🔌 ELIMINAR (DELETE)
  // -----------------------------------------------------------------
  const handleDelete = async () => {
    if (confirm('¿Estás seguro de que quieres eliminar este canal? Esta acción no se puede deshacer.')) {
      try {
        setLoading(true);
        // Llamamos a la función real del contexto
        await deleteChannel(channelId);
        console.log('Canal eliminado');
        onClose();
      } catch (error) {
        alert("Error al eliminar el canal.");
      } finally {
        setLoading(false);
      }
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
          {/* Aquí se muestra el conteo real */}
          <Label>({memberCount} miembros)</Label>
        </FlexBox>
      }
      footer={
        <Bar
          design="Footer"
          endContent={
            <>
              <Button design="Transparent" onClick={onClose} disabled={loading}>
                Cancelar
              </Button>
              <Button design="Emphasized" onClick={handleSave} disabled={loading}>
                {loading ? 'Guardando...' : 'Guardar cambios'}
              </Button>
            </>
          }
        />
      }
    >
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
              disabled={loading}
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
              disabled={loading}
            />
            <span className="text-xs text-zinc-400 self-end">
              {description.length}/200 caracteres
            </span>
          </FlexBox>
        </FlexBox>
        
        {/* --- Sección de Zona de Peligro --- */}
        <FlexBox direction={FlexBoxDirection.Column} className="space-y-2">
          <Title level="H5" icon="delete">Zona de peligro</Title>
          
          <div className="flex items-center justify-between p-4 rounded-md bg-red-900/20 border border-red-500">
            <FlexBox direction={FlexBoxDirection.Column}>
              <Title level="H6" className="text-red-400">Eliminar canal</Title>
              <Text className="text-zinc-300">Esta acción no se puede deshacer</Text>
            </FlexBox>
            <Button 
              icon="delete" 
              design="Negative" 
              onClick={handleDelete} // <-- Conectado a la función real
              disabled={loading}
            >
              {loading ? 'Eliminando...' : 'Eliminar'}
            </Button>
          </div>
        </FlexBox>

      </div>
    </Dialog>
  );
};

export default ChannelSettingsModal;