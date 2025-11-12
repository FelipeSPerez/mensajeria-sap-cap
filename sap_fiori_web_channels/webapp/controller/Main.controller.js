sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment" // <-- ¡IMPORTANTE AÑADIR ESTO!
], function (Controller, JSONModel, MessageToast, Fragment) { // <-- ¡Y AÑADIR AQUÍ!
    "use strict";

    return Controller.extend("com.inv.sapfioriwebchannels.controller.Main", {

        onInit: function () {
            // Modelo para la lista de canales (como antes)
            var oChannelsModel = new JSONModel();
            this.getView().setModel(oChannelsModel, "channelsModel");

            // --- NUEVO ---
            // Modelo para el formulario del nuevo canal
            var oNewChannelModel = new JSONModel({
                name: "",
                description: ""
            });
            this.getView().setModel(oNewChannelModel, "newChannelModel");
            // --- FIN DE LO NUEVO ---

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
            
            var oLayout = this.byId("flexibleColumnLayout");
            oLayout.setLayout("TwoColumnsMidExpanded");

            this.byId("placeholderBox").setVisible(false);
            this.byId("messageList").setVisible(true);

            this.byId("detailChannelInfo").setText(sChannelName + " + 0 miembros");
        },

        // ====================================================
        // === NUEVAS FUNCIONES PARA EL DIÁLOGO ===
        // ====================================================

        /**
         * Abre el diálogo para crear un canal.
         */
        onOpenCreateChannelDialog: function () {
            var oView = this.getView();

            // Carga el fragmento del diálogo si aún no se ha cargado
            if (!this.byId("createChannelDialog")) {
                Fragment.load({
                    id: oView.getId(),
                    name: "com.inv.sapfioriwebchannels.view.CreateChannelDialog",
                    controller: this
                }).then(function (oDialog) {
                    // Conecta el diálogo a la vista principal
                    oView.addDependent(oDialog);
                    oDialog.open();
                });
            } else {
                // Si ya está cargado, solo ábrelo
                this.byId("createChannelDialog").open();
            }
        },

        /**
         * Cierra el diálogo de creación.
         */
        onCloseDialog: function () {
            // Limpia el modelo del formulario
            this.getView().getModel("newChannelModel").setData({
                name: "",
                description: ""
            });
            // Cierra el diálogo
            this.byId("createChannelDialog").close();
        },

        /**
         * Lógica para el botón "Crear canal".
         */
        onCreateChannel: function () {
            var oNewChannelData = this.getView().getModel("newChannelModel").getData();

            // Validación simple
            if (!oNewChannelData.name) {
                MessageToast.show("Por favor, ingresa un nombre para el canal.");
                // Marca el campo de entrada como en error
                this.byId("channelNameInput").setValueState("Error");
                return;
            }

            // Si pasa la validación, quita el estado de error
            this.byId("channelNameInput").setValueState("None");

            // --- Lógica de Creación ---
            // Aquí es donde harías un 'fetch' con método POST
            // para enviar oNewChannelData a tu backend (SAP CDS).
            
            console.log("Datos del nuevo canal a crear:", oNewChannelData);
            MessageToast.show("Canal '" + oNewChannelData.name + "' creado (simulación).");

            // Cierra el diálogo después de crear
            this.onCloseDialog();
        }

    });
});