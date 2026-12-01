import React, { useState, useEffect } from 'react';
import {
  Dialog,
  Bar,
  Button,
  Title,
  Input,
  Avatar,
  Icon,
  Label,
  SegmentedButton,
  SegmentedButtonItem,
  List,
  ListItemStandard 
} from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxAlignItems } from '@ui5/webcomponents-react';
import { useChat } from '../../context/ChatContext';
import { useToast } from "../../context/ToastContext";
import { errorMessage } from "../../services/chatService";
import * as chatService from '../../services/chatService';
import { getUserProfilePic } from '../../services/chatService';

const ViewMembersModal = ({ open, onClose, channelId }) => {
  // 1. Obtener datos y funciones del contexto
  const { users, currentUserId, channelsForSidebar, leaveChannel, addMember } = useChat();
  const showToast = useToast();
  
  // 2. Identificar al Creador (para UI) y verificar si el usuario actual es Admin
  const currentChannel = channelsForSidebar.find(c => c.id === channelId);
  const creatorId = currentChannel?.creatorId;
  const channelName = currentChannel ? currentChannel.channelname : 'Cargando...';
  
  // Helper para extraer rol del ROLEID (formato: "ROL.MODULO")
  const getUserRole = (userId) => {
    const user = users.find(u => u.USERID === userId);
    if (!user || !user.roleid) {
      return null;
    }
    const parts = user.roleid.split('.');
    const rol = parts[0] || null;
    return rol; // Retorna solo el ROL (jefe, usuario, etc.)
  };
  
  // Verificar si el usuario actual tiene rol ADMIN
  const currentUserRole = getUserRole(currentUserId);
  const isAdmin = currentUserRole === 'jefe';
  const isCreator = currentUserId === creatorId;
  // Igual que el backend: el creador del canal o un jefe pueden quitar miembros
  const canManageMembers = isCreator || isAdmin;

  // --- ESTADOS ---
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('miembros');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Estados de Selección (AQUÍ ESTABA EL ERROR, DEBEN ESTAR AMBOS)
  const [selectedToKick, setSelectedToKick] = useState([]); 
  const [selectedToAdd, setSelectedToAdd] = useState([]);   // <--- ESTE FALTABA
  const [profilePics, setProfilePics] = useState({});

  // --- Cargar Miembros ---
  const loadMembers = async () => {
    if (!channelId) return;
    setLoading(true);
    try {
      const membersData = await chatService.getChannelMembers(channelId);
      
      const enrichedMembers = membersData.map(m => {
        const userDetails = users.find(u => u.USERID === m.USERID);
        return userDetails || { 
          USERID: m.USERID, 
          USERNAME: 'Usuario Desconocido', 
          ALIAS: '?', 
          initials: '??' 
        };
      });
      
      const finalMembers = enrichedMembers.map(m => ({
        ...m,
        initials: m.USERNAME ? m.USERNAME.substring(0, 2).toUpperCase() : '??'
      }));

      setMembers(finalMembers);
      
      // Cargar fotos de perfil de todos los miembros
      const pics = {};
      await Promise.all(
        finalMembers.map(async (member) => {
          const picUrl = await getUserProfilePic(member.USERID);
          if (picUrl) pics[member.USERID] = picUrl;
        })
      );
      setProfilePics(pics);
    } catch (error) {
      console.error("Error cargando miembros:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setSearchTerm('');
      setActiveTab('miembros');
      setSelectedToKick([]);
      setSelectedToAdd([]);
      loadMembers();
    }
  }, [open, channelId, users]);

  // --- Filtros ---
  const filteredMembers = members.filter(m =>
    m.USERNAME.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (m.ALIAS && m.ALIAS.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const candidates = users.filter(u => {
    const isMember = members.some(m => m.USERID === u.USERID);
    const matchesSearch = u.USERNAME.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (u.ALIAS && u.ALIAS.toLowerCase().includes(searchTerm.toLowerCase()));
    return !isMember && matchesSearch;
  });

  // Cargar fotos de perfil de candidatos cuando se abre la pestaña
  useEffect(() => {
    if (activeTab === 'agregar' && candidates.length > 0) {
      const loadCandidatePics = async () => {
        const pics = { ...profilePics };
        await Promise.all(
          candidates.map(async (candidate) => {
            if (!pics[candidate.USERID]) {
              const picUrl = await getUserProfilePic(candidate.USERID);
              if (picUrl) pics[candidate.USERID] = picUrl;
            }
          })
        );
        setProfilePics(pics);
      };
      loadCandidatePics();
    }
  }, [activeTab, candidates.length]);

  // --- HANDLERS ---

  // 1. Selección para Eliminar (Solo Admin)
  const handleMemberClick = (e) => {
    if (!canManageMembers) return;
    const clickedItem = e.detail.item;
    const userId = clickedItem.dataset.id; 
    if (userId === currentUserId) return;

    if (selectedToKick.includes(userId)) {
      setSelectedToKick(prev => prev.filter(id => id !== userId));
    } else {
      setSelectedToKick(prev => [...prev, userId]);
    }
  };

  // 2. Selección para Agregar
  const handleCandidateClick = (e) => {
    const clickedItem = e.detail.item;
    const userId = clickedItem.dataset.id; 
    
    if (selectedToAdd.includes(userId)) {
      setSelectedToAdd(prev => prev.filter(id => id !== userId));
    } else {
      setSelectedToAdd(prev => [...prev, userId]);
    }
  };

  // 3. Acción: Eliminar Miembros
  const handleKickSelected = async () => {
    if (selectedToKick.length === 0) return;

    if (confirm(`⚠️ ¿Estás seguro de eliminar a estos ${selectedToKick.length} usuarios?`)) {
      setLoading(true);
      try {
        const promises = selectedToKick.map(userId => 
            chatService.removeUserFromChannel(channelId, userId)
        );
        await Promise.all(promises);
        
        showToast("Miembros eliminados");
        setSelectedToKick([]); 
        await loadMembers();   
      } catch (error) {
        showToast(errorMessage(error, "No se pudieron eliminar los miembros"));
      } finally {
        setLoading(false);
      }
    }
  };

  // 4. Acción: Agregar Candidatos
  const handleAddSelected = async () => {
    if (selectedToAdd.length === 0) return;
    setLoading(true);
    try {
      const promises = selectedToAdd.map(userId => 
        addMember(channelId, userId)
      );
      await Promise.all(promises);
      
      showToast(`Se agregaron ${selectedToAdd.length} miembros`);
      setSelectedToAdd([]);
      setActiveTab('miembros');
      await loadMembers();
    } catch (error) {
      showToast(errorMessage(error, "No se pudieron agregar los miembros"));
    } finally {
      setLoading(false);
    }
  };

  // 5. Acción: Salir (Uno mismo)
  const handleLeaveChannel = async () => {
    if (confirm(`¿Salir del canal "${channelName}"?`)) {
       try {
         setLoading(true);
         await leaveChannel(channelId);
         onClose();
       } catch (error) {
         showToast(errorMessage(error, "No se pudo salir del canal"));
       } finally {
         setLoading(false);
       }
    }
  };

  // Helper visual
  const getStatusText = (memberId, alias) => {
    const memberRole = getUserRole(memberId);
    if (memberRole === 'jefe' && memberId === creatorId) return "👑📌 Administrador y Creador"
    if (memberRole === 'jefe') return "👑 Administrador";
    if (memberId === creatorId) return "📌 Creador";
    if (memberId === currentUserId) return "(Tú)";
    return `@${alias}`;
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      header={
        <Bar
          design="Header"
          startContent={
            <FlexBox alignItems="Center" className="gap-2">
              <Icon name="group" />
              <Title>Miembros de {channelName}</Title>
              <Label>({members.length})</Label>
            </FlexBox>
          }
          endContent={
            <Button icon="decline" design="Transparent" onClick={onClose} tooltip="Cerrar" />
          }
        />
      }
      footer={
        <Bar
          design="Footer"
          startContent={
            // Botón Eliminar (Solo Admin + Tab Miembros + Selección)
            (activeTab === 'miembros' && canManageMembers && selectedToKick.length > 0) ? (
                <Button 
                    icon="delete" 
                    design="Negative" 
                    onClick={handleKickSelected}
                    disabled={loading}
                >
                    {`Eliminar seleccionados (${selectedToKick.length})`}
                </Button>
            ) : null
          }
          endContent={
            <div className="flex w-full justify-end">
              {activeTab === 'miembros' ? (
                <Button 
                  icon="log" 
                  design="Attention"
                  onClick={handleLeaveChannel}
                  disabled={loading}
                >
                  Salir del canal
                </Button>
              ) : (
                <Button 
                  icon="add" 
                  design="Emphasized" 
                  onClick={handleAddSelected}
                  disabled={selectedToAdd.length === 0 || loading}
                >
                  {loading 
                    ? 'Agregando...' 
                    : `Agregar seleccionados (${selectedToAdd.length})`
                  }
                </Button>
              )}
            </div>
          }
        />
      }
    >
      <div className="p-6 space-y-4" style={{ width: '450px' }}>
        <Input
          icon="search"
          placeholder="Buscar usuarios..."
          style={{ width: '100%' }}
          value={searchTerm}
          onInput={(e) => setSearchTerm(e.target.value)}
        />
        
        <SegmentedButton className="w-full">
          <SegmentedButtonItem 
            pressed={activeTab === 'miembros'}
            onClick={() => setActiveTab('miembros')}
          >
            Miembros ({members.length})
          </SegmentedButtonItem>
          <SegmentedButtonItem 
            icon="add-employee" 
            pressed={activeTab === 'agregar'}
            onClick={() => setActiveTab('agregar')}
          >
            Agregar
          </SegmentedButtonItem>
        </SegmentedButton>

        <div className="h-64 overflow-y-auto">
          {/* LISTA DE MIEMBROS */}
          {activeTab === 'miembros' && (
            <List 
                mode={canManageMembers ? "MultiSelect" : "None"}
                onItemClick={handleMemberClick}
            >
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <ListItemStandard
                    key={member.USERID}
                    data-id={member.USERID}
                    image={
                      <Avatar 
                        size="S" 
                        initials={member.initials || '??'}
                        icon={profilePics[member.USERID] ? undefined : "person-placeholder"}
                      >
                        {profilePics[member.USERID] && (
                          <img src={profilePics[member.USERID]} alt={member.USERNAME} />
                        )}
                      </Avatar>
                    }
                    description={member.USERNAME}
                    additionalText={getStatusText(member.USERID, member.ALIAS)}
                    selected={canManageMembers && selectedToKick.includes(member.USERID)}
                    type={member.USERID === currentUserId ? "Inactive" : "Active"}
                  />
                ))
              ) : (
                <ListItemStandard description="No se encontraron miembros." />
              )}
            </List>
          )}

          {/* LISTA PARA AGREGAR */}
          {activeTab === 'agregar' && (
            <List 
              mode="MultiSelect" 
              onItemClick={handleCandidateClick}
            >
              {candidates.length > 0 ? (
                candidates.map((user) => (
                  <ListItemStandard
                    key={user.USERID}
                    data-id={user.USERID}
                    image={
                      <Avatar 
                        size="S" 
                        initials={user.USERNAME ? user.USERNAME.substring(0, 2).toUpperCase() : '??'} 
                        icon={profilePics[user.USERID] ? undefined : "person-placeholder"}
                        style={{ backgroundColor: '#2563eb' }}
                      >
                        {profilePics[user.USERID] && (
                          <img src={profilePics[user.USERID]} alt={user.USERNAME} />
                        )}
                      </Avatar>
                    }
                    description={user.USERNAME}
                    additionalText={`@${user.ALIAS}`}
                    selected={selectedToAdd.includes(user.USERID)}
                  />
                ))
              ) : (
                <ListItemStandard description="No hay más usuarios disponibles." />
              )}
            </List>
          )}
        </div>
      </div>
    </Dialog>
  );
};

export default ViewMembersModal;