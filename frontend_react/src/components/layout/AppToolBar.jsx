import React from 'react';
import { Bar, Button } from '@ui5/webcomponents-react';

const AppToolbar = () => {
  return (
    <Bar
      design="Header"
      // 1. Quita el startContent
      startContent={null} 
      
      // 2. Pon AMBOS botones en endContent
      endContent={
        <>
          <Button 
            icon="menu" 
            design="Transparent" 
            onClick={() => {}}
          />
          <Button 
            icon="bell" 
            design="Transparent" 
            onClick={() => {}}
          />
        </>
      }
    />
  );
};

export default AppToolbar;