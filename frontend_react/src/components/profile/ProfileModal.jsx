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
  Icon,
  Label
} from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection, FlexBoxJustifyContent, FlexBoxAlignItems } from '@ui5/webcomponents-react';
import { getCurrentUser, logout, enrichCurrentUserData } from '../../services/chatService';

// Importa el segundo modal
import EditProfileModal from './EditProfileModal';

const ProfileModal = ({ open, onClose }) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [user, setUser] = useState(null);
  
  // Cargar usuario cada vez que se abre el modal
  useEffect(() => {
    if (open) {
      const loadUserData = async () => {
        let currentUser = getCurrentUser() || {
          userid: 'N/A',
          username: 'Usuario',
          email: 'usuario@example.com',
          phone: 'N/A',
          alias: 'N/A'
        };
        
        // Enriquecer datos si no tiene los campos adicionales
        if (currentUser && (!currentUser.profilePicUrl || !currentUser.roleid || !currentUser.birthdate)) {
          currentUser = await enrichCurrentUserData();
        }
        
        setUser(currentUser);
      };
      
      loadUserData();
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

  // Función para extraer rol y módulo del ROLEID
  const parseRoleId = (roleid) => {
    if (!roleid) return { rol: 'N/A', modulo: 'N/A' };
    
    const parts = roleid.split('.');
    return {
      rol: parts[0] || 'N/A',
      modulo: parts[1] || 'N/A'
    };
  };

  // Función para formatear fecha de cumpleaños
  const formatBirthdate = (birthdate) => {
    if (!birthdate) return 'N/A';
    
    const date = new Date(birthdate);
    return date.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric' 
    });
  };

  // No renderizar hasta que tengamos el usuario
  if (!user) {
    return null;
  }

  const { rol, modulo } = parseRoleId(user.roleid);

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
            <Avatar 
              size="XL" 
              shape="Circle" 
              icon={user.profilePicUrl ? undefined : "person-placeholder"}
            >
              {user.profilePicUrl && (
                <img src={user.profilePicUrl} alt="Profile" />
              )}
            </Avatar>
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
            <div className="flex items-center gap-3 p-3 hover:bg-zinc-800 rounded-lg">
              <Icon name="calendar" style={{ color: '#60a5fa', minWidth: '20px' }} />
              <Text>Cumpleaños: <span className="font-bold text-white ml-1">{formatBirthdate(user.birthdate)}</span></Text>
            </div>
            <div className="flex items-center gap-3 p-3 hover:bg-zinc-800 rounded-lg">
              <Icon name="role" style={{ color: '#60a5fa', minWidth: '20px' }} />
              <Text>Rol: <span className="font-bold text-white ml-1">{rol}</span></Text>
            </div>
            <div className="flex items-center gap-3 p-3 hover:bg-zinc-800 rounded-lg">
              <Icon name="grid" style={{ color: '#60a5fa', minWidth: '20px' }} />
              <Text>Módulo: <span className="font-bold text-white ml-1">{modulo}</span></Text>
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