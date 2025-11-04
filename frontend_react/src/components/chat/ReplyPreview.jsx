import { Button } from '@ui5/webcomponents-react';
// (Asegúrate de importar el ícono "close" en tu main.jsx o App.jsx)
// import '@ui5/webcomponents-icons/dist/close.js';

/*
 * Props que recibirá:
 * - message: El objeto del mensaje al que se responde { sender, text }
 * - onCancel: Función para cerrar este preview
 */
export function ReplyPreview({ message, onCancel }) {
  if (!message) return null; // No mostrar nada si no hay mensaje

  return (
    <div className="flex items-center justify-between p-2 bg-gray-700 border-l-4 border-blue-400">
      <div className="flex-1 min-w-0 mx-2">
        <p className="font-semibold text-xs text-blue-300">{message.sender}</p>
        <p className="text-sm text-gray-200 truncate">{message.text}</p>
      </div>
      <Button 
        icon="decline" 
        design="Transparent" 
        onClick={onCancel} 
      />
    </div>
  );
}