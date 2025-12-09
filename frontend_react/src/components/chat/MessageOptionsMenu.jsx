import React from "react";
// --- 1. ¡TUS IMPORTACIONES! (Y un alias) ---
import { Popover, Button as PopoverButton } from "@ui5/webcomponents-react";

// 2. Importamos los íconos que necesitamos
// (Asegúrate de que Assets.js esté en main.jsx)
import "@ui5/webcomponents-icons/dist/show.js";
import "@ui5/webcomponents-icons/dist/edit.js";
import "@ui5/webcomponents-icons/dist/delete.js";
import "@ui5/webcomponents-icons/dist/delete.js";
import { getCurrentUser } from "../../services/chatService";

/*
 * Este componente es AHORA el Popover, basado en tu ButtonChannel.jsx
 */
export function MessageOptionsMenu({
  isOpen,
  anchorElement,
  isMine,
  onClose,
  onSelectDetails,
  onSelectEdit,
  onSelectDelete,
  openLink,
}) {
  // 3. Esta función ahora llama a la prop correspondiente
  const handleActionSelect = (action) => {
    if (action === "details") {
      onSelectDetails();
    }
    if (action === "edit") {
      onSelectEdit();
    }
    if (action === "delete") {
      onSelectDelete();
    }

    onClose(); // Cierra el menú después de cualquier clic
  };

  const user = getCurrentUser();

  return (
    <Popover
      open={isOpen}
      opener={anchorElement} // 4. Recibe el 'opener' del padre (MessageList)
      onClose={onClose}
      placementType="Bottom"
    >
      {/* 5. Usamos tu mismo layout de 'div' y 'PopoverButton' */}
      <div style={{ padding: "0.5rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        {/* Opción 1: Ver Detalles (Siempre visible) */}
        <PopoverButton icon="show" onClick={() => handleActionSelect("details")} style={{ justifyContent: "start" }}>
          Ver Detalles
        </PopoverButton>

        {/* Opción 2: Editar (Solo si es mío) */}
        {isMine && (
          <PopoverButton icon="edit" onClick={() => handleActionSelect("edit")} style={{ justifyContent: "start" }}>
            Editar Mensaje
          </PopoverButton>
        )}

        {/* Opción 3: Borrar (Solo si es mío) */}
        {isMine && (
          <PopoverButton
            icon="delete"
            design="Negative"
            onClick={() => handleActionSelect("delete")}
            style={{ justifyContent: "start" }}
          >
            Borrar Mensaje
          </PopoverButton>
        )}

        {openLink && (
          <PopoverButton
            icon="chain-link"
            style={{ justifyContent: "start" }}
            onClick={() => {
              const separator = openLink.includes("?") ? "&" : "?";
              const url = `${openLink}${separator}userid=${user.userid}`;
              window.open(url, "_blank", "noopener,noreferrer");
            }}
          >
            Abrir error
          </PopoverButton>
        )}
      </div>
    </Popover>
  );
}
