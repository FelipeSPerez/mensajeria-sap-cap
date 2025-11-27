// src/components/layout/MainLayout.jsx

import React from 'react';

// ACTUALIZADO: Acepta 'toolbar' (para AppToolbar) y 'header' (para Channel Header)
const MainLayout = ({ sidebar, toolbar, header, messages, input }) => {
  return (
    <div className="flex h-screen w-screen overflow-hidden">
      
      {/* --- PANEL IZQUIERDO --- */}
      <div className="w-80 flex-shrink-0">
        {sidebar}
      </div>

      {/* --- PANEL DERECHO --- */}
      <div className="flex flex-1 flex-col bg-zinc-900">
        
        {/* 1. Toolbar (Fijo - Notificaciones, Menu) */}
        <div className="flex-shrink-0">
          {toolbar}
        </div>

        {/* 2. Header del Canal (Dinámico - Título) */}
        <div className="flex-shrink-0">
          {header}
        </div>
        
        {/* 3. Área de Mensajes */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {messages}
        </main>
        
        {/* 4. Input de Mensajes */}
        <footer className="flex-shrink-0 p-4">
          {input}
        </footer>
      </div>

    </div>
  );
};

export default MainLayout;