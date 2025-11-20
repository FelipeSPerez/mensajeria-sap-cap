// src/components/profile/ProfileModal.jsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  Bar,
  Button,
  Title,
  Avatar,
  Text,
  ObjectStatus,
  Icon
} from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection, FlexBoxJustifyContent, FlexBoxAlignItems } from '@ui5/webcomponents-react';
import { getCurrentUser, logout } from '../../services/chatService';

// Importa el segundo modal
import EditProfileModal from './EditProfileModal';

const ProfileModal = ({ open, onClose }) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [user, setUser] = useState(null);
  
  // Cargar usuario cada vez que se abre el modal
  useEffect(() => {
    if (open) {
      const currentUser = getCurrentUser() || {
        userid: 'N/A',
        username: 'Usuario',
        email: 'usuario@example.com',
        phone: 'N/A',
        alias: 'N/A'
      };
      setUser(currentUser);
    }
  }, [open]);

  const handleEditClick = () => {
    onClose(); 
    setIsEditModalOpen(true); 
  };
  
  const handleEditModalClose = () => {
    setIsEditModalOpen(false);
    // Recargar datos del usuario después de editar
    const updatedUser = getCurrentUser();
    if (updatedUser) {
      setUser(updatedUser);
    }
  };

  const handleClose = () => {
    onClose();
  };
  
  const handleLogout = () => {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      logout();
      window.location.reload(); // Recargar para volver al login
    }
  };

  // No renderizar hasta que tengamos el usuario
  if (!user) {
    return null;
  }

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        header={<Title icon="employee">Mi Perfil</Title>}
        footer={
          <Bar
            design="Footer"
            endContent={
              <FlexBox className="gap-2">
                <Button design="Negative" onClick={handleLogout}>
                  Cerrar Sesión
                </Button>
                <Button design="Transparent" onClick={handleClose}>
                  Cerrar
                </Button>
                <Button icon="edit" design="Emphasized" onClick={handleEditClick}>
                  Editar Perfil
                </Button>
              </FlexBox>
            }
          />
        }
      > 
        <div className="p-6 space-y-6" style={{ width: '400px' }}>
          
          {/* Sección de Avatar y Nombre */}
          <FlexBox 
            direction={FlexBoxDirection.Column} 
            justifyContent={FlexBoxJustifyContent.Center} 
            alignItems={FlexBoxAlignItems.Center}
            className="space-y-3"
          >
            <Avatar size="XL" shape="Circle" icon="person-placeholder" />
            <Title level="H3">{user.username || user.alias || 'Usuario'}</Title>
            <FlexBox className="gap-2">
              <ObjectStatus state="Positive">Activo</ObjectStatus>
              <ObjectStatus state="Indication01">Disponible</ObjectStatus>
            </FlexBox>
          </FlexBox>

          {/* Sección de Información */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 hover:bg-zinc-800 rounded-lg">
              <Icon name="badge" style={{ color: '#60a5fa', minWidth: '20px' }} />
              <Text>ID de Usuario: <span className="font-bold text-white ml-1">{user.userid}</span></Text>
            </div>
            <div className="flex items-center gap-3 p-3 hover:bg-zinc-800 rounded-lg">
              <Icon name="user-edit" style={{ color: '#60a5fa', minWidth: '20px' }} />
              <Text>Alias: <span className="font-bold text-white ml-1">{user.alias}</span></Text>
            </div>
            <div className="flex items-center gap-3 p-3 hover:bg-zinc-800 rounded-lg">
              <Icon name="email" style={{ color: '#60a5fa', minWidth: '20px' }} />
              <Text>Email: <span className="font-bold text-white ml-1">{user.email}</span></Text>
            </div>
            <div className="flex items-center gap-3 p-3 hover:bg-zinc-800 rounded-lg">
              <Icon name="phone" style={{ color: '#60a5fa', minWidth: '20px' }} />
              <Text>Teléfono: <span className="font-bold text-white ml-1">{user.phone || 'N/A'}</span></Text>
            </div>
          </div>

          {/* --- SECCIÓN DE ESTADO (CORREGIDA) --- */}
          <FlexBox direction={FlexBoxDirection.Column} className="space-y-3 p-4 bg-zinc-800 rounded-lg">
            <Title level="H5" className="mb-2">Estado de Actividad</Title>
            
            {/* AQUÍ ESTÁ LA CORRECCIÓN:
              Quitamos el <Text> separado y el 'icon' roto.
              Ponemos "En línea" DENTRO del ObjectStatus.
            */}
            <ObjectStatus state="Positive">En línea</ObjectStatus>
          </FlexBox>

        </div>
      </Dialog>
      
      <EditProfileModal 
        open={isEditModalOpen}
        onClose={handleEditModalClose}
      />
    </>
  );
};

export default ProfileModal;