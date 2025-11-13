// src/components/layout/AppToolBar.jsx

import React from 'react';
import { Bar, Button } from '@ui5/webcomponents-react';
import NotificationPanel from '../common/NotificationPanel';

const AppToolbar = () => {
  return (
<Bar
      design="Header"
      startContent={null}
      endContent={
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <NotificationPanel /> {/* campana */}
          <Button icon="menu" design="Transparent" onClick={() => {}} />
        </div>
      }
    />
  );
};

export default AppToolbar;