sap.ui.define(["sap/ui/core/mvc/Controller", "sap/ui/model/json/JSONModel"], function (Controller, JSONModel) {
  "use strict";

  return Controller.extend("myApp.controller.NotificationPanel", {
    onInit: function () {
      // Modelo con datos de ejemplo
      const data = {
        notifications: {
          all: [
            {
              name: "Ana García",
              context: "en Desarrollo General • hace 1m",
              message: "Perfecto, gracias por la actualización",
            },
            {
              name: "María Rodríguez",
              context: "en Desarrollo General • hace 2m",
              message: "La reunión será a las 3pm",
            },
            { name: "Diego Silva", context: "en Random • hace 3m", message: "La reunión será a las 3pm" },
          ],
          mentions: [
            { name: "Laura Pérez", context: "te mencionó en #general • hace 5m", message: "@Tú ¿puedes revisar esto?" },
          ],
          chats: [
            {
              name: "Grupo Diseño UX",
              context: "Nuevo mensaje • hace 10m",
              message: "Chicos, ya está el nuevo prototipo",
            },
          ],
        },
      };

      const oModel = new JSONModel(data);
      this.getView().setModel(oModel);
    },

    onOpenNotifications: function (oEvent) {
      const oPopover = this.byId("notifPopover");
      oPopover.openBy(oEvent.getSource());
    },

    onMarkAllRead: function () {
      sap.m.MessageToast.show("Todas las notificaciones marcadas como leídas");
    },
  });
});
