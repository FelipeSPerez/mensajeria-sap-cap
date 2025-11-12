sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, JSONModel, MessageToast, Fragment, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("com.inv.sapfioriwebchannels.controller.Main", {

        // ====================================================
        // === FUNCIONES EXISTENTES ===
        // ====================================================

        onInit: function () {
            // Modelo para la lista de canales
            var oChannelsModel = new JSONModel();
            this.getView().setModel(oChannelsModel, "channelsModel");

            // Modelo para el formulario del nuevo canal
            var oNewChannelModel = new JSONModel({
                name: "",
                description: ""
            });
            this.getView().setModel(oNewChannelModel, "newChannelModel");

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
                    console.error("Error en fetch o al renderizar:", error);
                    MessageToast.show("No se pudieron cargar los canales: " + error.message);
                });
        },

        /**
         * Se llama al seleccionar un canal de cualquiera de las listas.
         */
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

        // --- FUNCIONES PARA EL DIÁLOGO DE CREAR CANAL ---

        onOpenCreateChannelDialog: function () {
            var oView = this.getView();
            if (!this.byId("createChannelDialog")) {
                Fragment.load({
                    id: oView.getId(),
                    name: "com.inv.sapfioriwebchannels.view.CreateChannelDialog",
                    controller: this
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    oDialog.open();
                });
            } else {
                this.byId("createChannelDialog").open();
            }
        },

        onCloseDialog: function () {
            this.getView().getModel("newChannelModel").setData({ name: "", description: "" });
            var oChannelNameInput = this.byId("channelNameInput");
            if (oChannelNameInput) {
                oChannelNameInput.setValueState("None");
            }
            this.byId("createChannelDialog").close();
        },

        onCreateChannel: function () {
            var oNewChannelData = this.getView().getModel("newChannelModel").getData();
            var oChannelNameInput = this.byId("channelNameInput");

            if (!oNewChannelData.name || oNewChannelData.name.trim() === "") {
                MessageToast.show("Por favor, ingresa un nombre para el canal.");
                oChannelNameInput.setValueState("Error");
                oChannelNameInput.setValueStateText("El nombre es obligatorio.");
                return;
            }

            oChannelNameInput.setValueState("None");
            console.log("Datos del nuevo canal a crear:", oNewChannelData);
            MessageToast.show("Canal '" + oNewChannelData.name + "' creado (simulación).");
            this.onCloseDialog();
        },

        // --- FUNCIONES PARA EL MENÚ POPOVER DEL CANAL ---

        onOpenChannelMenu: function (oEvent) {
            var oView = this.getView();
            var oButton = oEvent.getSource(); 

            if (!this._pChannelMenuPopover) {
                this._pChannelMenuPopover = Fragment.load({
                    id: oView.getId(),
                    name: "com.inv.sapfioriwebchannels.view.ChannelMenuPopover",
                    controller: this
                }).then(function (oPopover) {
                    oView.addDependent(oPopover);
                    return oPopover;
                });
            }

            this._pChannelMenuPopover.then(function(oPopover) {
                oPopover.openBy(oButton);
            });
        },

        onViewMembers: function () {
            this.byId("channelMenuPopover").close();
            this.onOpenMembersDialog();
        },

        onChannelSettings: function () {
            MessageToast.show("Acción: Configuración del canal");
            this.byId("channelMenuPopover").close();
        },

        // --- FUNCIONES PARA EL DIÁLOGO DE MIEMBROS ---

        onOpenMembersDialog: function () {
            var oView = this.getView();
            if (!this.byId("viewMembersDialog")) {
                Fragment.load({
                    id: oView.getId(),
                    name: "com.inv.sapfioriwebchannels.view.ViewMembersDialog",
                    controller: this
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    oDialog.open();
                });
            } else {
                this.byId("viewMembersDialog").open();
            }
        },

        onCloseMembersDialog: function () {
            this.byId("viewMembersDialog").close();
        },

        onLeaveChannel: function () {
            MessageToast.show("Acción: Salir del canal");
            this.onCloseMembersDialog();
        },
        
        onAddMember: function (oEvent) {
            var oUserContext = oEvent.getSource().getBindingContext("channelsModel");
            var sUserName = oUserContext.getProperty("FULLNAME");
            MessageToast.show("Agregando a " + sUserName + " (simulación)");
        },

        // --- FUNCIONES DE BÚSQUEDA ---

        onSearchChannels: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue");
            var aFilters = [];

            if (sQuery && sQuery.length > 0) {
                var oFilter = new Filter({
                    path: "CHANNELNAME",
                    operator: FilterOperator.Contains,
                    value1: sQuery,
                    caseSensitive: false 
                });
                aFilters.push(oFilter);
            }

            var oChannelList = this.byId("channelList");
            var oSystemList = this.byId("systemList");

            oChannelList.getBinding("items").filter(aFilters);
            oSystemList.getBinding("items").filter(aFilters);
        },

        onSearchMembers: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue");
            var aFilters = [];

            if (sQuery && sQuery.length > 0) {
                var oFilter = new Filter({
                    path: "FULLNAME",
                    operator: FilterOperator.Contains,
                    value1: sQuery,
                    caseSensitive: false
                });
                aFilters.push(oFilter);
            }

            var oMembersList = this.byId("membersList");
            var oAddMembersList = this.byId("addMembersList");

            if (oMembersList) {
                oMembersList.getBinding("items").filter(aFilters);
            }
            if (oAddMembersList) {
                oAddMembersList.getBinding("items").filter(aFilters);
            }
        },


        // ====================================================
        // === NUEVAS FUNCIONES FUSIONADAS ===
        // ====================================================

        // Abrir Dialog de usuario
        onOpenUserDialog: function () {
            // Esta función espera que tengas un Fragmento o Diálogo
            // con el id="userDialog" en tu vista.
            var oUserDialog = this.byId("userDialog");
            if (oUserDialog) {
                oUserDialog.open();
            } else {
                MessageToast.show("Error: Fragmento 'userDialog' no encontrado.");
                // Aquí deberías cargar el fragmento como en onOpenMembersDialog
            }
        },

        // Cerrar Dialog de usuario
        onCloseUserDialog: function () {
            var oUserDialog = this.byId("userDialog");
            if (oUserDialog) {
                oUserDialog.close();
            }
        },

        // Cambiar base de datos desde el menú
        onChangeDatabase: function (oEvent) {
            var sDatabase = oEvent.getSource().getText();
            MessageToast.show("Seleccionaste: " + sDatabase);
        },

        // Abrir Popover de notificaciones
        onOpenNotifications: function (oEvent) {
            var oButton = oEvent.getSource();
            // Esta función espera que tengas un Popover
            // con el id="notificationsPopover" en tu vista.
            var oPopover = this.byId("notificationsPopover");
            if (oPopover) {
                oPopover.openBy(oButton);
            } else {
                MessageToast.show("Error: Fragmento 'notificationsPopover' no encontrado.");
                // Aquí deberías cargar el fragmento como en onOpenChannelMenu
            }
        }

    });
});