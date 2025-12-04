// src/components/chat/MessageDetailsModal.jsx
import React, { useEffect, useState } from 'react';
import {
  Dialog,
  Bar,
  Button,
  Label,
  Text,
  FlexBox,
  FlexBoxDirection,
  Title, // Importa Title
  List,
  ListItemStandard
} from '@ui5/webcomponents-react';

import { getAllView } from '../../services/chatService';

// (Asegúrate de tener las importaciones de Dialog, Bar, etc.,
// ya sea desde la raíz o desde /dist/ según tu versión)

export function MessageDetailsModal({ message, onClose }) {
  const isOpen = !!message;

  if (!isOpen) {
    return null;
  }

  // Pequeña función para formatear la auditoría
  const formatUserTime = (user, date, time) => {
    if (!user) return <Text>N/A</Text>;
    return <Text>{user} - {date} {time}</Text>;
  }

  const [visto, setVisto] = useState([]);

  useEffect( async ()=>{
    const vistos = await getAllView(message.MSGID)
    setVisto(vistos)
    console.log(vistos)
  }, [message])

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      headerText="Detalles del Mensaje"
      footer={
        <Bar endContent={<Button onClick={onClose}>Cerrar</Button>} />
      }
    >
      {/* Usamos un layout de 2 columnas con FlexBox y Tailwind */}
      <div className="p-4 space-y-4">

        {/* Título (si existe) */}
        {message.TITLE && (
          <FlexBox direction={FlexBoxDirection.Column} className="mb-3">
            <Label>Título:</Label>
            <Title level="H5">{message.TITLE}</Title>
          </FlexBox>
        )}

        {/* Contenido */}
        <FlexBox direction={FlexBoxDirection.Column} className="mb-3">
          <Label>Contenido:</Label>
          {/* pre-wrap respeta los saltos de línea */}
          <p className="text-sm whitespace-pre-wrap p-2 bg-gray-700 rounded max-w-lg">
            {message.LONGCONTENT}
          </p>
        </FlexBox>

        {/* Auditoría */}
        <div className="grid grid-cols-2 gap-4">
          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Creado por:</Label>
            {/* NOTA: 'message.REGUSER' es 'u-001'.
              Necesitarías pasar el 'users' map del contexto
              para mostrar el nombre real "Tú".
              Por ahora, mostramos el ID.
            */}
            {formatUserTime(message.senderName, message.REGDATE, message.REGTIME)}
          </FlexBox>

          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Última modificación:</Label>
            {formatUserTime(message.modifierName, message.MODDATE, message.MODTIME)}
          </FlexBox>

          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Activo:</Label>
            <Text>{message.ACTIVED ? 'Sí' : 'No'}</Text>
          </FlexBox>

          <FlexBox direction={FlexBoxDirection.Column}>
            <Label>Borrado:</Label>
            <Text>{message.DELETED ? 'Sí' : 'No'}</Text>
          </FlexBox>

          <div>
            <Label>Visto por:</Label>
            <List>
              {visto.map((item)=>(
                <ListItemStandard>
                  {item.REGUSER}
                </ListItemStandard>
              ))}
            </List>
          </div>
        </div>
      </div>
    </Dialog>
  );
}