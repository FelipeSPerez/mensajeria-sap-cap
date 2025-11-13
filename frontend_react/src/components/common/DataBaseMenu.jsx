// src/components/common/DatabaseMenu.jsx

import React, { useState, useRef } from 'react';
import { Button, Popover, Button as PopoverButton } from '@ui5/webcomponents-react';

// Importa los iconos necesarios
import "@ui5/webcomponents-icons/dist/menu.js";
import "@ui5/webcomponents-icons/dist/database.js"; 

function DatabaseMenu({ onSelectMondongo, onSelectCosmos, activeDB }) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const buttonRef = useRef(null); // Para "anclar" el popover

  const handleMenuClick = () => {
    setIsPopoverOpen(true);
  };
  
  const handleClose = () => {
    setIsPopoverOpen(false);
  };

  const handleActionSelect = (action) => {
    if (action === 'mondongo') {
      if (onSelectMondongo) onSelectMondongo();
    }
    if (action === 'cosmos') {
      if (onSelectCosmos) onSelectCosmos();
    }
    setIsPopoverOpen(false); // Cierra el popover
  };

  return (
    <div>
      <Button 
        ref={buttonRef} // Asigna el ref al botón
        design="Transparent" 
        icon="menu" 
        onClick={handleMenuClick}
        tooltip="Seleccionar Base de Datos"
      />
      
      <Popover 
        open={isPopoverOpen}
        opener={buttonRef.current} // Usa el ref
        onClose={handleClose}
        placementType="Bottom"
      >
        <div style={{ padding: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          
          {/* Opción 1: Mondongo */}
          <PopoverButton 
            icon="database" 
            onClick={() => handleActionSelect("mondongo")}
            style={{ justifyContent: 'start' }}
            pressed={activeDB === 'mondongo'} // Muestra cuál está activo
          >
            Base de datos Mondongo
          </PopoverButton>
          
          {/* Opción 2: Azure Cosmos */}
          <PopoverButton 
            icon="database" 
            onClick={() => handleActionSelect("cosmos")}
            style={{ justifyContent: 'start' }}
            pressed={activeDB === 'cosmos'} // Muestra cuál está activo
          >
            Base de datos Azure Cosmos
          </PopoverButton>

        </div>
      </Popover>
    </div>
  );
}

export default DatabaseMenu;