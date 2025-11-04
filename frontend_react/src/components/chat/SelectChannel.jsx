import React from 'react';
import { Icon } from '@ui5/webcomponents-react';
// (Recuerda tener @ui5/webcomponents-icons/dist/Assets.js en main.jsx)

export function SelectChannel() {
  return (
    // Centramos todo y le damos el fondo oscuro
    <div className="flex flex-col items-center justify-center h-full text-gray-500 bg-gray-800">
      <Icon name="discussion-2" style={{ fontSize: '6rem', marginBottom: '1rem' }} />
      <h2 className="text-xl font-semibold text-gray-300">Selecciona un canal</h2>
      <p>Elige un canal de la lista para comenzar a chatear.</p>
    </div>
  );
}