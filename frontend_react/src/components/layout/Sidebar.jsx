import React from 'react';
import {
  Bar,
  Button,
  Title,
  Avatar,
  Input
} from '@ui5/webcomponents-react';
import { FlexBox } from '@ui5/webcomponents-react';

const Sidebar = ({ children, searchValue, onSearchChange, onAddClick }) => {
  return (
    // **Tailwind para la columna y el color de fondo**
    <div className="flex h-full flex-col bg-zinc-800">
      
      {/* 1. AppBar del Sidebar (UI5 se adaptará al tema oscuro) */}
      <Bar
        design="Header"
        startContent={
          <FlexBox>
            <Avatar icon="person-placeholder" size="S" />
            <Title level="H5" style={{ marginLeft: '0.5rem' }}>Tú</Title>
          </FlexBox>
        }
        endContent={
          <Button icon="add" design="Transparent" onClick={onAddClick} />
        }
      />

      {/* 2. Búsqueda */}
      <div className="p-4">
        <Input
          icon="search"
          placeholder="Buscar canales, usuarios, mensaje"
          style={{ width: '100%' }}
          value={searchValue}
          onInput={onSearchChange}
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