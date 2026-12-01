// Notificación del navegador para mensajes nuevos. Si el navegador no las soporta
// o el usuario no dio permiso, no hace nada: el mensaje igual aparece en el chat.
export default function showBrowserNotification(title, message) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  new Notification(title, { body: message });
}
