import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import "@ui5/webcomponents/dist/Button.js";
import "@ui5/webcomponents/dist/Icon.js";
import "@ui5/webcomponents/dist/TabContainer.js";
import "@ui5/webcomponents/dist/Tab.js";
import "@ui5/webcomponents/dist/List.js";
import "@ui5/webcomponents-icons/dist/bell.js";

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("all");
  const [position, setPosition] = useState({ top: 0, right: 0 });
  const panelRef = useRef(null);
  const buttonRef = useRef(null);

  const notifications = {
    all: [
      { id: 1, title: "Actualización completada", message: "El sistema se actualizó correctamente.", time: "hace 2 min" },
      { id: 2, title: "Nuevo mensaje", message: "Juan te ha enviado un mensaje.", time: "hace 10 min" },
      { id: 3, title: "Reinicio programado", message: "El servidor se reiniciará mañana.", time: "hace 1 hora" },
    ],
    system: [
      { id: 1, title: "Actualización completada", message: "El sistema se actualizó correctamente.", time: "hace 2 min" },
      { id: 3, title: "Reinicio programado", message: "El servidor se reiniciará mañana.", time: "hace 1 hora" },
    ],
    message: [
      { id: 2, title: "Nuevo mensaje", message: "Juan te ha enviado un mensaje.", time: "hace 10 min" },
    ],
  };

  // 🔹 Configurar el listener del botón
  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    const clickHandler = (e) => {
      e.stopPropagation();
      console.log("Button clicked, toggling open state");
      
      // Calcular la posición del botón
      const rect = button.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right
      });
      
      setOpen(prev => {
        console.log("Previous state:", prev, "New state:", !prev);
        return !prev;
      });
    };

    button.addEventListener('click', clickHandler);

    return () => {
      button.removeEventListener('click', clickHandler);
    };
  }, []);

  // 🔹 Detectar clic fuera
  // 🔹 Manejar tecla Escape
  const handleEscape = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  // 🔹 Log para debug
  useEffect(() => {
    console.log("NotificationBell - open state changed:", open);
  }, [open]);

  // 🔹 Detectar clic fuera (compatible con shadow DOM / web components)
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      const path = (e.composedPath && e.composedPath()) || (e.path || []);

      const clickedInsidePanel = panelRef.current && (path.indexOf(panelRef.current) !== -1 || panelRef.current.contains(e.target));
      const clickedOnButton = buttonRef.current && (path.indexOf(buttonRef.current) !== -1 || buttonRef.current.contains(e.target));

      if (!clickedInsidePanel && !clickedOnButton) {
        setOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div className="notification-bell" style={{ position: 'relative', display: 'inline-block' }}>
      {/* 🔔 Botón */}
      <div 
        ref={buttonRef}
        style={{ 
          display: 'inline-block', 
          cursor: 'pointer',
          position: 'relative'
        }}
      >
        <ui5-button design="Transparent">
          <ui5-icon name="bell"></ui5-icon>
        </ui5-button>
        <div 
          style={{
            position: 'absolute',
            top: '-6px',
            right: '-6px',
            backgroundColor: '#dc2626',
            color: 'white',
            borderRadius: '50%',
            width: '20px',
            height: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '10px',
            fontWeight: 'bold',
            pointerEvents: 'none'
          }}
        >
          {notifications.all.length}
        </div>
      </div>

      {/* 🧾 Panel de notificaciones */}
      {open && createPortal(
        <div
          ref={panelRef}
          style={{
            position: 'fixed',
            top: `${position.top}px`,
            right: `${position.right}px`,
            width: '320px',
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
            zIndex: 9999,
            overflow: 'hidden'
          }}
        >
          {/* Header con tabs */}
          <div style={{ borderBottom: '1px solid #e5e7eb' }}>
            <ui5-tabcontainer
              onItemSelect={(e) => {
                const key = e.detail.item.getAttribute('data-key');
                setTab(key);
              }}
              selected-index={["all", "system", "message"].indexOf(tab)}
            >
              <ui5-tab data-key="all" text="Todas"></ui5-tab>
              <ui5-tab data-key="system" text="Sistema"></ui5-tab>
              <ui5-tab data-key="message" text="Mensajes"></ui5-tab>
            </ui5-tabcontainer>
          </div>

          {/* Lista de notificaciones */}
          <div style={{ maxHeight: '256px', overflowY: 'auto' }}>
            <ui5-list>
              {notifications[tab].map((n) => (
                <ui5-li
                  key={n.id}
                  description={n.time}
                  additional-text={n.message}
                  style={{ 
                    padding: '12px',
                    borderBottom: '1px solid #f3f4f6'
                  }}
                >
                  {n.title}
                </ui5-li>
              ))}
            </ui5-list>
          </div>

          {/* Footer opcional */}
          <div style={{ 
            padding: '12px', 
            borderTop: '1px solid #e5e7eb',
            textAlign: 'center',
            backgroundColor: '#f9fafb'
          }}>
            <ui5-button design="Transparent">Ver todas las notificaciones</ui5-button>
          </div>
        </div>,
        document.body
      )}

      {/* Estilos para debugging */}
      <style>{`
        .notification-bell ui5-button {
          cursor: pointer;
        }
        
        .notification-bell ui5-list {
          border: none;
        }
        
        .notification-bell ui5-li {
          cursor: pointer;
          transition: background-color 0.2s;
        }
        
        .notification-bell ui5-li:hover {
          background-color: #f3f4f6;
        }
      `}</style>
    </div>
  );
};

export default NotificationBell;