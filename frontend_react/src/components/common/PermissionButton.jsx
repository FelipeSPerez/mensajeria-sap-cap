import React from "react";
import "@ui5/webcomponents/dist/Button.js";
import { useToast } from "../../context/ToastContext";

export function PermissionBtn() {
  const showToast = useToast();

  const handleRequestPermission = async () => {
    // Verifica si el navegador soporta notificaciones
    if (!("Notification" in window)) {
      showToast("Tu navegador no soporta notificaciones");
      return;
    }

    // Ya permitido → dispara una notificación
    if (Notification.permission === "granted") {
      new Notification("¡Permiso ya concedido!", {
        body: "Puedes recibir notificaciones"
      });
      return;
    }

    // Pedir permiso (solo funciona porque está dentro de un click handler)
    if (Notification.permission === "default") {
      const permission = await Notification.requestPermission();

      if (permission === "granted") {
        new Notification("¡Permiso concedido!", {
          body: "Ya puedes recibir notificaciones"
        });
      } else {
        showToast("Denegaste el permiso de notificaciones");
      }
      return;
    }

    // Si lo negó
    if (Notification.permission === "denied") {
      showToast("Las notificaciones están bloqueadas; habilítalas en la configuración del navegador");
    }
  };

  return (
    <ui5-button
      design="Emphasized"
      onClick={handleRequestPermission}
    >
      Permitir Notificaciones
    </ui5-button>
  );
}
