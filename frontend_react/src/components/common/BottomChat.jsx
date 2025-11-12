import React, { useState, useRef } from 'react';
import { Button, Popover, Button as PopoverButton } from '@ui5/webcomponents-react';

// se importan los iconos 
import "@ui5/webcomponents-icons/dist/overflow.js";
import "@ui5/webcomponents-icons/dist/group.js";
import "@ui5/webcomponents-icons/dist/favorite.js";
import "@ui5/webcomponents-icons/dist/settings.js";

// 1. ACEPTA LAS NUEVAS PROPS
function ButtomChat({ onSettingsClick, onViewMembersClick }) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const buttonRef = useRef(null);

  const handleMoreOptionsClick = () => {
    setIsPopoverOpen(true);
  };
  
  const handleActionSelect = (action) => {
    // 2. COMPRUEBA QUÉ ACCIÓN SE SELECCIONÓ
    if (action === "Configuración del canal") {
      if (onSettingsClick) onSettingsClick();
    
    // 3. AÑADE ESTA LÓGICA PARA "VER MIEMBROS"
    } else if (action === "Ver miembros") {
      if (onViewMembersClick) onViewMembersClick();

    } else {
      alert(`INSERTE API AQUI para: ${action}`);
    }
    setIsPopoverOpen(false); // Cierra el popover
  };

  const handleClose = () => {
    setIsPopoverOpen(false);
  };

  return (
    <div>
      <Button 
        ref={buttonRef}
        design="Transparent" 
        icon="overflow" 
        onClick={handleMoreOptionsClick}
        tooltip="Más opciones"
        accessibleName="Abrir menú de opciones"
        style={{ marginLeft: '10px' }}
      />
      
      <Popover 
        open={isPopoverOpen}
        opener={buttonRef.current}
        onClose={handleClose}
        placementType="Bottom"
      >
        <div style={{ padding: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {/* Ver miembros */}
          <PopoverButton 
            icon="group" 
            onClick={() => handleActionSelect("Ver miembros")} // <-- Esta línea
            style={{ justifyContent: 'start' }}
          >
            Ver miembros
          </PopoverButton>
          
          {/* Mensajes destacados */}
          <PopoverButton 
            icon="favorite" 
            onClick={() => handleActionSelect("Mensajes destacados")}
            style={{ justifyContent: 'start' }}
          >
            Mensajes destacados
          </PopoverButton>
          
          {/* Configuración del canal */}
          <PopoverButton 
            icon="settings" 
            onClick={() => handleActionSelect("Configuración del canal")}
            style={{ justifyContent: 'start' }}
          >
            Configuración del canal
          </PopoverButton>
        </div>
      </Popover>
    </div>
  );
}

export default ButtomChat;