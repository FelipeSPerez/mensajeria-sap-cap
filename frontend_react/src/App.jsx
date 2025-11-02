// src/App.jsx
import React from 'react';

// 1. Importa TUS 4 componentes de layout
import MainLayout from './components/layout/MainLayout';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import AppToolbar from './components/layout/AppToolBar'; // <-- ¡El nuevo!

// --- 2. Placeholders estáticos (solo para rellenar espacio) ---
const PlaceholderCanales = () => <div className="p-4 text-zinc-400">(Aquí irá la lista de canales)</div>;
const PlaceholderMensajes = () => <div className="text-zinc-400 text-center">(Aquí irán los mensajes)</div>;
const PlaceholderInput = () => <div className="rounded-lg bg-zinc-800 p-4 text-zinc-400">(Aquí irá el input)</div>;
// ---

function App() {
  
  // 3. Renderiza el esqueleto (MainLayout)
  return (
    <div className="h-screen w-screen overflow-hidden bg-zinc-900 text-white">
      <MainLayout
        // --- Prop para el Sidebar ---
        sidebar={
          <Sidebar
            searchValue=""
            onSearchChange={() => {}}
            onAddClick={() => {}}
          >
            <PlaceholderCanales />
          </Sidebar>
        }

        // --- Prop para el Toolbar FIJO (¡NUEVO!) ---
        toolbar={
          <AppToolbar />
        }
        
        // --- Prop para el Header del Canal ---
        header={
          <Header
            channelName="Esqueleto del Canal"
            channelDescription="Descripción del canal"
            memberCount={0}
          />
        }
        
        // --- Props para Mensajes e Input ---
        messages={<PlaceholderMensajes />}
        input={<PlaceholderInput />}
      />
    </div>
  );
}

export default App;