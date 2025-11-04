import React, { useState, useRef } from 'react';
import { Button, Popover, Button as PopoverButton } from '@ui5/webcomponents-react';

// se importan los iconos 
import "@ui5/webcomponents-icons/dist/overflow.js";
import "@ui5/webcomponents-icons/dist/group.js";
import "@ui5/webcomponents-icons/dist/delete.js";

function ButtonChannel() {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const buttonRef = useRef(null);

  const handleMoreOptionsClick = () => {
    setIsPopoverOpen(true);
  };
  
  const handleActionSelect = (action) => {
    alert("INSERTE API AQUI");
    setIsPopoverOpen(false);
  };

  const handleClose = () => {
    setIsPopoverOpen(false);
  };

  return (
    <div style={{ padding: '50px' }}>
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
          {/* Gestionar miembros */}
          <PopoverButton 
            icon="group" 
            onClick={() => handleActionSelect("Gestionar miembros")}
            style={{ justifyContent: 'start' }}
          >
            Gestionar miembros
          </PopoverButton>
          
          {/* Eliminar canal */}
          <PopoverButton 
            icon="delete" 
            design="Negative"
            onClick={() => handleActionSelect("Eliminar canal")}
            style={{ justifyContent: 'start' }}
          >
            Eliminar canal
          </PopoverButton>
        </div>
      </Popover>
    </div>
  );
}

export default ButtonChannel;