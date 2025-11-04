import React, { useState } from 'react';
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

const EditProfileModal = ({ open, onClose }) => {
  // Estado para el formulario (debería venir del Context)
  const [username, setUsername] = useState('Tú');
  const [email, setEmail] = useState('currentUser@empresa.com');
  const [phone, setPhone] = useState('+1 (555) 123-4567');
  const [bio, setBio] = useState('Descripción del perfil aquí...');

  const handleSave = () => {
    // Lógica para guardar...
    onClose();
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
              <Button design="Transparent" onClick={onClose}>
                Cancelar
              </Button>
              <Button icon="save" design="Emphasized" onClick={handleSave}>
                Guardar Cambios
              </Button>
            </>
          }
        />
      }
    >
      {/* Usamos Tailwind para el padding y anchos */}
      <div className="p-6 space-y-5" style={{ width: '450px' }}>

        {/* Sección de Avatar con ícono de cámara */}
        <FlexBox direction={FlexBoxDirection.Column} justifyContent={FlexBoxJustifyContent.Center} className="items-center space-y-2">
          {/* Contenedor relativo para superponer el botón */}
          <div className="relative">
            <Avatar size="XL" shape="Circle" icon="person-placeholder" />
            <Button 
              icon="camera" 
              design="Default" 
              className="absolute bottom-1 right-1"
              style={{ borderRadius: '50%' }}
            />
          </div>
          <Text className="text-zinc-400">Haz clic en el ícono de cámara para cambiar tu avatar</Text>
        </FlexBox>

        {/* Formulario */}
        <FlexBox direction={FlexBoxDirection.Column} className="space-y-4">
          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Nombre de usuario</Label>
            <Input value={username} onInput={(e) => setUsername(e.target.value)} />
          </FlexBox>

          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Email</Label>
            <Input type="Email" value={email} onInput={(e) => setEmail(e.target.value)} />
          </FlexBox>

          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Teléfono</Label>
            <Input type="Tel" value={phone} onInput={(e) => setPhone(e.target.value)} />
          </FlexBox>

          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Biografía</Label>
            <TextArea
              value={bio}
              onInput={(e) => setBio(e.target.value)}
              placeholder="Descripción del perfil aquí..."
              style={{ width: '100%', minHeight: '80px' }}
            />
          </FlexBox>
        </FlexBox>
      </div>
    </Dialog>
  );
};

export default EditProfileModal;