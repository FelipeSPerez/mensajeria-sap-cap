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
import { useChat } from '../../context/ChatContext';

const ChannelSettingsModal = ({ open, onClose, channelId }) => {
  const { channelsForSidebar, updateChannelDetails, deleteChannel } = useChat();

  // --- Estados del formulario ---
  const [channelName, setChannelName] = useState('');
  const [description, setDescription] = useState('');
  const [hasNotifications, setHasNotifications] = useState(true);
  const [isPrivate, setIsPrivate] = useState(false);
  const [memberCount, setMemberCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // 🔌 CARGAR DATOS
  useEffect(() => {
    if (open && channelId) {
      const currentChannel = channelsForSidebar.find(c => c.id === channelId);

      if (currentChannel) {
        setChannelName(currentChannel.channelname || '');
        setDescription(currentChannel.description || '');
        setMemberCount(currentChannel.memberCount || 0);
      }
    }
  }, [open, channelId, channelsForSidebar]);

  // 🔌 GUARDAR
  const handleSave = async () => {
    if (!channelName.trim()) {
      alert("El nombre del canal es obligatorio.");
      return;
    }

    try {
      setLoading(true);
      await updateChannelDetails(channelId, channelName, description);
      alert('Canal actualizado correctamente');
      onClose(); 
    } catch (error) {
      console.error('Error al actualizar:', error);
      alert("Error al actualizar el canal: " + error.message);
    } finally {
      setLoading(false);
    }
  };
  
  // 🔌 ELIMINAR (MEJORADO CON VALIDACIÓN DE ERROR)
  const handleDelete = async () => {
    if (confirm('⚠️ ¿Estás seguro de que quieres eliminar este canal? Esta acción eliminará el canal para todos y no se puede deshacer.')) {
      try {
        setLoading(true);
        await deleteChannel(channelId);
        
        // Si sale bien, cerramos
        onClose();
      } catch (error) {
        console.error('Error al eliminar:', error);
        
        // --- AQUÍ ESTÁ LA CLAVE PARA MOSTRAR TU MENSAJE ---
        // Intentamos extraer el mensaje específico que manda el Backend
        const backendMsg = error.response?.data?.error?.message || // Estructura común OData/CAP
                           error.response?.data?.error ||          // Estructura simple
                           error.message;                          // Fallback genérico

        alert("❌ No se pudo eliminar el canal:\n" + backendMsg);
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

        {/* Formulario */}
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
        
        {/* Zona de Peligro */}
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
              onClick={handleDelete}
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