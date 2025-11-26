import React, { useState, useRef, useEffect } from "react";
import { Button, Popover, Button as PopoverButton } from "@ui5/webcomponents-react";

// Import icons
import "@ui5/webcomponents-icons/dist/menu.js";
import "@ui5/webcomponents-icons/dist/database.js";
import "@ui5/webcomponents-icons/dist/table-view.js";
function DatabaseMenu({ onSelectMondongo, onSelectCosmos, onOpenUserMessages }) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [activeDB, setActiveDB] = useState("mongo");
  const buttonRef = useRef(null);

  useEffect(() => {
    const savedDB = localStorage.getItem("activeDB") || "mongo";
    setActiveDB(savedDB);
  }, []);

  const handleMenuClick = () => setIsPopoverOpen(true);
  const handleClose = () => setIsPopoverOpen(false);

  const handleActionSelect = (dbSelected) => {
    localStorage.setItem("activeDB", dbSelected);
    setActiveDB(dbSelected);

    if (dbSelected === "mongo" && onSelectMondongo) onSelectMondongo("mongo");
    if (dbSelected === "cosmos" && onSelectCosmos) onSelectCosmos("cosmos");

    setIsPopoverOpen(false);
  };

  return (
    <div>
      <Button
        ref={buttonRef}
        design="Transparent"
        icon="menu"
        onClick={handleMenuClick}
        tooltip="Seleccionar Base de Datos"
      />

      <Popover
        open={isPopoverOpen}
        opener={buttonRef.current}
        onClose={handleClose}
        placementType="Bottom"
      >
        <div
          style={{
            padding: "0.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.25rem",
          }}
        >
          {/* MongoDB */}
          <PopoverButton
            icon="database"
            onClick={() => handleActionSelect("mongo")}
            style={{ justifyContent: "start" }}
            pressed={activeDB === "mongo"}
          >
            Base de datos Mondongo
          </PopoverButton>

          {/* Cosmos */}
          <PopoverButton
            icon="database"
            onClick={() => handleActionSelect("cosmos")}
            style={{ justifyContent: "start" }}
            pressed={activeDB === "cosmos"}
          >
            Base de datos Azure Cosmos
          </PopoverButton>

          {/* NUEVA OPCIÓN: Mensajes de Usuarios */}
          <PopoverButton
            icon="table-view"
            onClick={() => onOpenUserMessages()}
            style={{ justifyContent: "start" }}
          >
            Mensajes de Usuarios
          </PopoverButton>
        </div>
      </Popover>
    </div>
  );
}

export default DatabaseMenu;
