// src/components/common/DatabaseMenu.jsx

import React, { useState, useRef, useEffect } from "react";
import { Button, Popover, Button as PopoverButton } from "@ui5/webcomponents-react";

// Importa íconos UI5
import "@ui5/webcomponents-icons/dist/menu.js";
import "@ui5/webcomponents-icons/dist/database.js";

function DatabaseMenu({ onSelectMondongo, onSelectCosmos }) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [activeDB, setActiveDB] = useState("mongo"); // default
  const buttonRef = useRef(null);

  // ------------------------------------------------
  // 🔥 Cargar selección guardada en localStorage
  // ------------------------------------------------
  useEffect(() => {
    const savedDB = localStorage.getItem("activeDB") || "mongo";
    setActiveDB(savedDB);
  }, []);

  const handleMenuClick = () => {
    setIsPopoverOpen(true);
  };

  const handleClose = () => {
    setIsPopoverOpen(false);
  };

  // ------------------------------------------------
  // 🔥 Guardar selección y notificar al padre
  // ------------------------------------------------
  const handleActionSelect = (dbSelected) => {
    // guardar en localStorage
    localStorage.setItem("activeDB", dbSelected);
    setActiveDB(dbSelected);

    // ejecutar callbacks
    if (dbSelected === "mongo" && onSelectMondongo) {
      onSelectMondongo("mongo");
    }
    if (dbSelected === "cosmos" && onSelectCosmos) {
      onSelectCosmos("cosmos");
    }

    setIsPopoverOpen(false);
  };

  return (
    <div>
      {/* Botón hamburguesa */}
      <Button
        ref={buttonRef}
        design="Transparent"
        icon="menu"
        onClick={handleMenuClick}
        tooltip="Seleccionar Base de Datos"
      />

      {/* Popover UI5 */}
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

          {/* Azure Cosmos */}
          <PopoverButton
            icon="database"
            onClick={() => handleActionSelect("cosmos")}
            style={{ justifyContent: "start" }}
            pressed={activeDB === "cosmos"}
          >
            Base de datos Azure Cosmos
          </PopoverButton>
        </div>
      </Popover>
    </div>
  );
}

export default DatabaseMenu;
