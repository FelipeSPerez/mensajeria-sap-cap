// src/components/layout/Sidebar.jsx

import React from 'react';
import {
  Bar,
  Button,
  Title,
  Avatar,
  Input
} from '@ui5/webcomponents-react';
import { FlexBox } from '@ui5/webcomponents-react';

// **ACTUALIZACIÓN:**
// Ahora también acepta props para la barra de búsqueda y el botón "Añadir".
const Sidebar = ({
  children,           // Para la <ChannelList />
  searchValue,        // El valor actual del input
  onSearchChange,     // La función que se ejecuta al escribir
  onAddClick          // La función para el botón '+'
}) => {
  
  return (
    // Tailwind para la columna y el color de fondo
    <div className="flex h-full flex-col bg-zinc-800">
      
      {/* 1. AppBar del Sidebar (Botón '+' ahora es dinámico) */}
      <Bar
        design="Header"
        startContent={
          <FlexBox>
            <Avatar icon="person-placeholder" size="S" />
            <Title level="H5" style={{ marginLeft: '0.5rem' }}>Tú</Title>
          </FlexBox>
        }
        endContent={
          <Button 
            icon="add" 
            design="Transparent"
            onClick={onAddClick} // Conectado a la prop
          />
        }
      />

      {/* 2. Búsqueda (Input ahora es dinámico) */}
      <div className="p-4">
        <Input
          icon="search"
          placeholder="Buscar canales, usuarios, mensaje"
          style={{ width: '100%' }}
          value={searchValue}       // Conectado a la prop
          onInput={onSearchChange}  // Conectado a la prop
        />
      </div>

      {/* 3. Área de Lista de Canales (Dinámica) */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
};

export default Sidebar;