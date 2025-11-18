import React, { useState, useRef, useEffect } from "react";
import "@ui5/webcomponents/dist/Button.js";
import "@ui5/webcomponents/dist/Icon.js";
import "@ui5/webcomponents/dist/TabContainer.js";
import "@ui5/webcomponents/dist/Tab.js";
import "@ui5/webcomponents/dist/List.js";
import "@ui5/webcomponents/dist/ListItemStandard.js"; // ✅ correcto
import "@ui5/webcomponents-icons/dist/bell.js";


const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("all");
  const panelRef = useRef(null);
  const buttonRef = useRef(null);

  // 🔹 Notificaciones de ejemplo
  const notifications = {
    all: [
      { id: 1, title: "Actualización completada", message: "El sistema se actualizó correctamente.", time: "hace 2 min" },
      { id: 2, title: "Nuevo mensaje", message: "Juan te ha enviado un mensaje.", time: "hace 10 min" },
      { id: 3, title: "Recordatorio", message: "Revisa el informe mensual.", time: "hace 1 hora" },
    ],
    system: [
      { id: 1, title: "Actualización completada", message: "El sistema se actualizó correctamente.", time: "hace 2 min" },
      { id: 3, title: "Recordatorio", message: "Revisa el informe mensual.", time: "hace 1 hora" },
    ],
    message: [
      { id: 2, title: "Nuevo mensaje", message: "Juan te ha enviado un mensaje.", time: "hace 10 min" },
    ],
  };

  // 🟢 Detectar clic fuera del panel
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [open]);

  // 🟢 Escuchar click del ui5-button (React no lo capta por onClick)
  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    const handleClick = (e) => {
      e.stopPropagation();
      setOpen((prev) => !prev);
    };

    customElements.whenDefined("ui5-button").then(() => {
      button.addEventListener("click", handleClick);
    });

    return () => button.removeEventListener("click", handleClick);
  }, []);

  return (
    <div className="relative inline-block">
      {/* 🔔 Botón de campana */}
      <ui5-button ref={buttonRef} design="Transparent" class="relative">
        <ui5-icon name="bell" />
        <div className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-4.5 h-4.5 flex items-center justify-center text-[10px] font-bold">
          {notifications.all.length}
        </div>
      </ui5-button>

      {/* 🧾 Panel de notificaciones */}
      {open && (
        <div
          ref={panelRef}
          className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-[999] animate-fadeIn"
        >
          <ui5-tabcontainer
            onitemselect={(e) => setTab(e.detail.item.dataset.key)}
            selected-index={["all", "system", "message"].indexOf(tab)}
            class="w-full"
          >
            <ui5-tab data-key="all">Todas</ui5-tab>
            <ui5-tab data-key="system">Sistema</ui5-tab>
            <ui5-tab data-key="message">Mensajes</ui5-tab>
          </ui5-tabcontainer>

          <ui5-list class="max-h-64 overflow-y-auto">
            {notifications[tab].map((n) => (
              <ui5-standard-list-item
                key={n.id}
                description={n.time}
                additional-text={n.message}
              >
                {n.title}
              </ui5-standard-list-item>
            ))}
          </ui5-list>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;



