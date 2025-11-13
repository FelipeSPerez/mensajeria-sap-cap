// src/components/layout/AppToolBar.jsx

import React from 'react';
<<<<<<< HEAD
import { Bar, Button } from '@ui5/webcomponents-react';
import NotificationPanel from '../common/NotificationPanel';
=======
import { Bar } from '@ui5/webcomponents-react'; // Button ya no se necesita aquí
/* import NotificationPanel from '../common/NotificationPanel';
 */import DatabaseMenu from '../common/DataBaseMenu'; // <-- 1. Importa el nuevo menú
>>>>>>> 1864cf932f33297115c7cd8cd585f1928ca832bf

// 2. Acepta las nuevas props de App.jsx
const AppToolbar = ({ className, onSelectMondongo, onSelectCosmos, activeDB }) => {
  return (
<Bar
      design="Header"
      startContent={null}
      endContent={



        // Usamos un div con flex para alinear los dos iconos
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
           <NotificationPanel />         
          {/* 3. Reemplaza el <Button> estático con el <DatabaseMenu> */}
          <DatabaseMenu 
            onSelectMondongo={onSelectMondongo}
            onSelectCosmos={onSelectCosmos}
            activeDB={activeDB}
          />
        </div>
      }
    />
  );
};

export default AppToolbar;