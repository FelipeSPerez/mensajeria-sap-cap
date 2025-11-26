import React, { useState, useEffect } from 'react';
import {
  Dialog,
  Bar,
  Button,
  Title,
  Avatar,
  Text,
  Label,
  Input,
  TextArea
} from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection, FlexBoxJustifyContent } from '@ui5/webcomponents-react';
import { getCurrentUser, updateExternalUser } from '../../services/chatService';

const EditProfileModal = ({ open, onClose }) => {
  // Estado para el formulario
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [alias, setAlias] = useState('');
  const [userid, setUserid] = useState('');
  const [profilePicUrl, setProfilePicUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Cargar datos del usuario cuando se abre el modal - SIEMPRE FRESCO
  useEffect(() => {
    if (open) {
      const user = getCurrentUser(); // Leer AQUÍ para obtener datos actualizados
      if (user) {
        setUsername(user.username || '');
        setEmail(user.email || '');
        setPhone(user.phone || '');
        setAlias(user.alias || '');
        setUserid(user.userid || '');
        setProfilePicUrl(user.profilePicUrl || '');
        setError('');
      }
    }
  }, [open]);

  const handleSave = async () => {
    try {
      setLoading(true);
      setError('');
      
      const updatedUser = await updateExternalUser(userid, {
        username,
        alias,
        phone
      });
      
      console.log('Perfil actualizado exitosamente');
      alert('Perfil actualizado exitosamente');
      
      onClose();
      
    } catch (err) {
      console.error('❌ Error al guardar perfil:', err);
      setError(err.message || 'Error al actualizar el perfil');
      alert('❌ Error al actualizar el perfil: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      header={<Title>Editar Perfil</Title>}
      footer={
        <Bar
          design="Footer"
          endContent={
            <>
              <Button design="Transparent" onClick={onClose} disabled={loading}>
                Cancelar
              </Button>
              <Button icon="save" design="Emphasized" onClick={handleSave} disabled={loading}>
                {loading ? 'Guardando...' : 'Guardar Cambios'}
              </Button>
            </>
          }
        />
      }
    >
      {/* Usamos Tailwind para el padding y anchos */}
      <div className="p-6 space-y-5" style={{ width: '450px' }}>

        {error && (
          <div className="p-3 bg-red-900/20 border border-red-500 rounded text-red-200">
            {error}
          </div>
        )}

        {/* Sección de Avatar */}
        <FlexBox direction={FlexBoxDirection.Column} justifyContent={FlexBoxJustifyContent.Center} className="items-center space-y-2">
          <Avatar 
            size="XL" 
            shape="Circle" 
            icon={profilePicUrl ? undefined : "person-placeholder"}
          >
            {profilePicUrl && (
              <img src={profilePicUrl} alt="Profile" />
            )}
          </Avatar>
          <Text className="text-zinc-400 text-sm">ID: {userid}</Text>
        </FlexBox>

        {/* Formulario */}
        <FlexBox direction={FlexBoxDirection.Column} className="space-y-4">
          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Nombre de usuario</Label>
            <Input 
              value={username} 
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
            />
          </FlexBox>

          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Alias</Label>
            <Input 
              value={alias} 
              disabled
              readonly
            />
          </FlexBox>

          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Email</Label>
            <Input 
              type="Email" 
              value={email} 
              disabled
              readonly
            />
          </FlexBox>

          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Teléfono</Label>
            <Input 
              type="Tel" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)}
              disabled={loading}
            />
          </FlexBox>
        </FlexBox>
      </div>
    </Dialog>
  );
};

export default EditProfileModal;