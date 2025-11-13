import React, { useState, useRef, useEffect } from "react";
import "@ui5/webcomponents/dist/Button";
import "@ui5/webcomponents/dist/Icon";
import "@ui5/webcomponents/dist/TabContainer";
import "@ui5/webcomponents/dist/Tab";
import "@ui5/webcomponents/dist/List";
import "@ui5/webcomponents/dist/ListItemStandard.js";



const NotificationPanel = () => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("all");
  const panelRef = useRef(null);

  const notifications = {
    all: [
      { id: 1, title: "Actualización completada", message: "El sistema se actualizó correctamente.", time: "hace 2 min" },
      { id: 2, title: "Nuevo mensaje", message: "Juan te ha enviado un mensaje.", time: "hace 10 min" },
      { id: 3, title: "Reinicio programado", message: "El servidor se reiniciará mañana.", time: "hace 1 hora" },
      { id: 4, title: "Reinicio programado", message: "El servidor se reiniciará mañana.", time: "hace 1 hora" },
    ],
    system: [
      { id: 1, title: "Actualización completada", message: "El sistema se actualizó correctamente.", time: "hace 2 min" },
      { id: 3, title: "Reinicio programado", message: "El servidor se reiniciará mañana.", time: "hace 1 hora" },
    ],
    message: [
      { id: 2, title: "Nuevo mensaje", message: "Juan te ha enviado un mensaje.", time: "hace 10 min" },
    ],
  };

  useEffect(() => {
    console.log(open)
  }, [open])


useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setOpen(false);
      }
    };


     const timerId = setTimeout(() => {
      document.addEventListener("click", handleClickOutside);
    }, 0);

    return () => {
      clearTimeout(timerId); // Limpiamos el timer si el componente se desmonta rápido
      document.removeEventListener("click", handleClickOutside);
    };
  }, [open])


  return (
    <div style={{ position: "relative", display: "inline-block" }} ref={panelRef}>
      <ui5-button design="Transparent" onClick={(e) => {
          e.stopPropagation(); 
          setOpen(!open);
        }} style={{ position: "relative" }}>
        <ui5-icon name="bell" />
        <div
          style={{
            position: "absolute",
            top: "-5px",
            right: "-5px",
            backgroundColor: "#e53935",
            color: "white",
            borderRadius: "50%",
            width: "18px",
            height: "18px",
            fontSize: "11px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "bold",
          }}
        >
          {notifications.all.length}
        </div>
      </ui5-button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "40px",
            right: 0,
            width: "320px",
            background: "white",
            border: "1px solid #ddd",
            borderRadius: "8px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
            zIndex: 100,
          }}
        >
          <ui5-tabcontainer
            onitemselect={(e) => setTab(e.detail.item.getAttribute("data-key"))}
            selected-index={["all", "system", "message"].indexOf(tab)}
            style={{ width: "100%" }}
          >
            <ui5-tab data-key="all">Todas</ui5-tab>
            <ui5-tab data-key="system">Sistema</ui5-tab>
            <ui5-tab data-key="message">Mensajes</ui5-tab>
          </ui5-tabcontainer>

          <ui5-list
            style={{
              maxHeight: "250px",
              overflowY: "auto",
            }}
          >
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

export default NotificationPanel;
