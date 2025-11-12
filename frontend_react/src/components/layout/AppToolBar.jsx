// src/components/layout/AppToolBar.jsx

import React from 'react';
import { Bar, Button } from '@ui5/webcomponents-react';
//import NotificationPanel from '../common/NotificationPanel';

const AppToolbar = () => {
  return (
    <Bar
      design="Header"
      startContent={null} 
      endContent={
        // --- ¡AQUÍ ESTÁ EL FIX DE ALINEACIÓN! ---
        // Usamos un único div con Flexbox para agrupar los botones
        <div className="flex items-center">
{/*           <NotificationPanel />
 */}          <Button 
            icon="menu" 
            design="Transparent" 
            onClick={() => {}}
          />
        </div>
      }
    />
  );
};

export default AppToolbar;