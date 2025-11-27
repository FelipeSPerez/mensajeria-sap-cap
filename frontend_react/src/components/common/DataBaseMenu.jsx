import React, { useState, useRef, useEffect } from "react";
import { Button, Popover, Button as PopoverButton } from "@ui5/webcomponents-react";

// Import icons
import "@ui5/webcomponents-icons/dist/menu.js";
import "@ui5/webcomponents-icons/dist/database.js";
import "@ui5/webcomponents-icons/dist/table-view.js";
import "@ui5/webcomponents-icons/dist/customer-history.js";
function DatabaseMenu({ onSelectMondongo, onSelectCosmos, onOpenUserMessages,onOpenActivityReport }) {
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
        tooltip="Menú de Datos"
      />

      <Popover
        open={isPopoverOpen}
        opener={buttonRef.current}
        onClose={handleClose}
        placementType="Bottom"
      >
        <div style={{ padding: "0.5rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <PopoverButton
            icon="database"
            onClick={() => handleActionSelect("mongo")}
            style={{ justifyContent: "start" }}
            pressed={activeDB === "mongo"}
          >
            BD Mondongo (MongoDB)
          </PopoverButton>

          <PopoverButton
            icon="database"
            onClick={() => handleActionSelect("cosmos")}
            style={{ justifyContent: "start" }}
            pressed={activeDB === "cosmos"}
          >
            BD Azure Cosmos
          </PopoverButton>
            
          <div style={{ height: "1px", background: "#444", margin: "4px 0" }}></div>

          {/* Opción Antigua: Mensajes de Usuarios (Tabla estática) */}
          <PopoverButton
            icon="table-view"
            onClick={() => {
                if(onOpenUserMessages) onOpenUserMessages();
                setIsPopoverOpen(false);
            }}
            style={{ justifyContent: "start" }}
          >
            Mensajes de Usuarios
          </PopoverButton>

          {/* Opción Nueva: Reporte de Actividad (Tabla Dinámica) */}
          <PopoverButton
            icon="customer-history"
            onClick={() => {
                if(onOpenActivityReport) onOpenActivityReport();
                setIsPopoverOpen(false);
            }}
            style={{ justifyContent: "start" }}
          >
            Monitor de Actividad
          </PopoverButton>

        </div>
      </Popover>
    </div>
  );
}

export default DatabaseMenu;
