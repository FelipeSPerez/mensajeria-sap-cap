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
import { FlexBox, FlexBoxDirection, FlexBoxJustifyContent, FlexBoxAlignItems } from '@ui5/webcomponents-react';
import { useChat } from '../../context/ChatContext';
import * as chatService from '../../services/chatService';

const ViewMembersModal = ({ open, onClose, channelId }) => {
  const { users, currentUserId, channelsForSidebar } = useChat();
  
  // Estados
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('miembros');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Estado para la selección múltiple de candidatos
  const [selectedCandidates, setSelectedCandidates] = useState([]);

  const currentChannel = channelsForSidebar.find(c => c.id === channelId);
  const channelName = currentChannel ? currentChannel.channelname : 'Cargando...';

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
      setSelectedCandidates([]); // Limpiar selección al abrir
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

  // --- HANDLERS ---

  // 1. Manejar clic en candidatos (Toggle selección)
  const handleCandidateClick = (e) => {
    const clickedItem = e.detail.item;
    const userId = clickedItem.dataset.id;
    
    if (selectedCandidates.includes(userId)) {
      setSelectedCandidates(prev => prev.filter(id => id !== userId));
    } else {
      setSelectedCandidates(prev => [...prev, userId]);
    }
  };

  // 2. Agregar TODOS los seleccionados
  const handleAddSelected = async () => {
    if (selectedCandidates.length === 0) return;
    setLoading(true);

    try {
      // Ejecutar todas las peticiones en paralelo
      const promises = selectedCandidates.map(userId => 
        chatService.addUserToChannel(channelId, userId)
      );
      
      await Promise.all(promises);
      
      alert(`✅ Se agregaron ${selectedCandidates.length} usuarios correctamente.`);
      
      // Limpiar y recargar
      setSelectedCandidates([]);
      setActiveTab('miembros'); // Volver a la lista de miembros
      await loadMembers();
      
    } catch (error) {
      console.error("Error agregando múltiples:", error);
      alert("Hubo un error al agregar algunos usuarios.");
    } finally {
      setLoading(false);
    }
  };

  // 3. Salir del Canal (Funcionalidad Real)
  const handleLeaveChannel = async () => {
    if (confirm(`¿Estás seguro de que quieres salir del canal "${channelName}"?`)) {
       try {
         setLoading(true);
         // Llamada al servicio real
         await chatService.removeUserFromChannel(channelId, currentUserId);
         alert("Has salido del canal.");
         onClose();
         window.location.reload(); // O usar el contexto para refrescar la lista de canales
       } catch (error) {
         console.error("Error al salir del canal:", error);
         alert("Error al intentar salir del canal.");
       } finally {
         setLoading(false);
       }
    }
  };
  
  const handleRemoveMember = async (e, memberId) => {
    // e.stopPropagation(); 
    if (memberId === currentUserId) return;
    
    if (confirm('¿Seguro que quieres eliminar a este miembro?')) {
        try {
            await chatService.removeUserFromChannel(channelId, memberId);
            await loadMembers(); // Recargar lista
        } catch (error) {
            console.error("Error eliminando miembro:", error);
        }
    }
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
            <Button
              icon="decline"
              design="Transparent"
              onClick={onClose}
              tooltip="Cerrar"
            />
          }
        />
      }
      footer={
        <Bar
          design="Footer"
          endContent={
            // --- FOOTER DINÁMICO ---
            <div className="flex w-full justify-end">
              {activeTab === 'miembros' ? (
                // Botón SALIR (Rojo) - Solo visible en pestaña Miembros
                <Button 
                  icon="log" 
                  design="Negative" 
                  className="w-full"
                  onClick={handleLeaveChannel}
                  disabled={loading}
                >
                  {loading ? 'Procesando...' : 'Salir del canal'}
                </Button>
              ) : (
                // Botón AGREGAR (Azul) - Solo visible en pestaña Agregar
                <Button 
                  icon="add" 
                  design="Emphasized" 
                  className="w-full"
                  onClick={handleAddSelected}
                  disabled={selectedCandidates.length === 0 || loading}
                >
                  {loading 
                    ? 'Agregando...' 
                    : `Agregar usuarios seleccionados (${selectedCandidates.length})`
                  }
                </Button>
              )}
            </div>
          }
        />
      }
    >
      <div className="p-6 space-y-4" style={{ width: '450px' }}>
        <p className="text-zinc-300 text-sm">
          Gestiona los miembros del canal.
        </p>
        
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
          
          {/* TAB 1: VER MIEMBROS (Lista Normal) */}
          {activeTab === 'miembros' && (
            <List mode="None">
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <ListItemStandard
                    key={member.USERID}
                    image={<Avatar size="S" initials={member.initials || '??'} />}
                    description={member.USERNAME}
                    additionalText={member.USERID === currentUserId ? '(Tú)' : `@${member.ALIAS}`}
                  >
                    {member.USERID !== currentUserId && (
                      <Button
                        slot="endContent"
                        icon="delete"
                        design="Transparent"
                        style={{ color: '#ef4444' }}
                        onClick={(e) => handleRemoveMember(e, member.USERID)}
                        tooltip="Eliminar miembro"
                      />
                    )}
                  </ListItemStandard>
                ))
              ) : (
                <ListItemStandard description="No se encontraron miembros." />
              )}
            </List>
          )}

          {/* TAB 2: AGREGAR MIEMBROS (Lista MultiSelect) */}
          {activeTab === 'agregar' && (
            <List 
              mode="MultiSelect" 
              onItemClick={handleCandidateClick} // Manejamos la selección aquí
            >
              {candidates.length > 0 ? (
                candidates.map((user) => (
                  <ListItemStandard
                    key={user.USERID}
                    data-id={user.USERID} // Importante para saber cuál se seleccionó
                    image={
                      <Avatar 
                        size="S" 
                        initials={user.USERNAME ? user.USERNAME.substring(0, 2).toUpperCase() : '??'} 
                        style={{ backgroundColor: '#2563eb' }}
                      />
                    }
                    description={user.USERNAME}
                    additionalText={`@${user.ALIAS}`}
                    selected={selectedCandidates.includes(user.USERID)} // Estado del checkbox
                  />
                ))
              ) : (
                <ListItemStandard description="No hay más usuarios disponibles para agregar." />
              )}
            </List>
          )}

        </div>
      </div>
    </Dialog>
  );
};

export default ViewMembersModal;