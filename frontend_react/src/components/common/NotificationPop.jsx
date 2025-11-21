export default function showBrowserNotification(title, message) {
  // Verificar soporte
  if (!("Notification" in window)) {
    alert("Este navegador no soporta notificaciones");
    return;
  }

  // Ya tiene permiso
  if (Notification.permission === "granted") {
    new Notification(title, {
      body: message,
      icon: "/icon.png" // opcional
    });
    return;
  }

  // No tiene permiso, pedirlo
  if (Notification.permission !== "denied") {
    Notification.requestPermission().then(permission => {
      if (permission === "granted") {
        new Notification(title, {
          body: message,
          icon: "/icon.png" // opcional
        });
      }
    });
  }
}
