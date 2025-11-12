sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function (Controller, JSONModel, MessageToast) {
    "use strict";

    return Controller.extend("com.inv.sapfioriwebchannels.controller.Main", {

        onInit: function () {
            var oChannelsModel = new JSONModel();
            this.getView().setModel(oChannelsModel, "channelsModel");

            // Ruta a tu archivo de datos mock
            var sDataPath = sap.ui.require.toUrl("com/inv/sapfioriwebchannels/model/mockChannels.json");

            fetch(sDataPath)
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Error al cargar mockChannels.json. Status: " + response.status);
                    }
                    return response.json();
                })
                .then(data => {
                    oChannelsModel.setData(data);
                })
                .catch(error => {
                    console.error("Error en fetch:", error);
                    MessageToast.show("No se pudieron cargar los canales: " + error.message);
                });
        },

        onChannelSelect: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("listItem");
            var oContext = oSelectedItem.getBindingContext("channelsModel");
            var sChannelName = oContext.getProperty("CHANNELNAME");
            
            MessageToast.show("Canal seleccionado: " + sChannelName);
            
            // Lógica para mostrar la segunda columna
            var oLayout = this.byId("flexibleColumnLayout");
            oLayout.setLayout("TwoColumnsMidExpanded");

            // Ocultar el placeholder y mostrar la lista de mensajes (vacía por ahora)
            this.byId("placeholderBox").setVisible(false);
            this.byId("messageList").setVisible(true);

            // Actualizar el título de la cabecera
            this.byId("detailChannelInfo").setText(sChannelName + " + 0 miembros");
        }
    });
});