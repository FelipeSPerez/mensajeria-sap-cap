import React, { useState, useRef } from 'react';
import { Button, Popover, Button as PopoverButton } from '@ui5/webcomponents-react';

function ButtomChat({ onSettingsClick, onViewMembersClick }) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const buttonRef = useRef(null);

  const handleMoreOptionsClick = (e) => {
    e.stopPropagation(); // Evita que se seleccione el canal al hacer clic en el botón
    setIsPopoverOpen(true);
  };
  
  const handleActionSelect = (action) => {
    if (action === "Configuración del canal" && onSettingsClick) onSettingsClick();
    if (action === "Ver miembros" && onViewMembersClick) onViewMembersClick();
    setIsPopoverOpen(false); 
  };

  const handleClose = (e) => {
    e.stopPropagation();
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
            onClick={() => handleActionSelect("Ver miembros")}
            style={{ justifyContent: 'start' }}
          >
            Ver miembros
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