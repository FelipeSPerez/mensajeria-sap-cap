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
        // === INICIALIZACIÓN Y CARGA DE DATOS ===
        // ====================================================

        onInit: function () {
            // Modelo para las listas (canales, usuarios, miembros, etc.)
            var oChannelsModel = new JSONModel();
            this.getView().setModel(oChannelsModel, "channelsModel");

            // Modelo para el formulario del nuevo canal
            var oNewChannelModel = new JSONModel({
                name: "",
                description: ""
            });
            this.getView().setModel(oNewChannelModel, "newChannelModel");

            // Modelo para los mensajes del chat activo
            var oChatModel = new JSONModel({ messages: [] });
            this.getView().setModel(oChatModel, "chatModel");

            // --- INTEGRADO ---
            // Modelo para el canal que se está configurando
            var oSelectedChannelModel = new JSONModel();
            this.getView().setModel(oSelectedChannelModel, "selectedChannelModel");
            // --- FIN INTEGRADO ---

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
                    // Carga los datos en el modelo. La vista se actualiza sola.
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

            // --- INTEGRADO ---
            // Guardar los datos del canal seleccionado para el diálogo de configuración
            // Hacemos una copia para no editar el modelo original accidentalmente
            var oSelectedChannelData = Object.assign({}, oContext.getObject());
            
            // Simular datos que podrían no estar en la lista principal
            oSelectedChannelData.name = oSelectedChannelData.CHANNELNAME; // Mapear nombre
            oSelectedChannelData.description = "Descripción de " + oSelectedChannelData.CHANNELNAME; // Simulación
            oSelectedChannelData.notifications = true; // Simulación
            oSelectedChannelData.private = false; // Simulación
            this.getView().getModel("selectedChannelModel").setData(oSelectedChannelData);
            // --- FIN INTEGRADO ---
            
            MessageToast.show("Canal seleccionado: " + sChannelName);
            
            // Cargar/limpiar el modelo de chat
            var oChatModel = this.getView().getModel("chatModel");
            // (Simulación) Cargar mensajes para este canal
            oChatModel.setData({ 
                messages: [
                    { 
                        authorName: "Sistema", 
                        messageText: "Conectado a " + sChannelName, 
                        timestamp: new Date().toLocaleTimeString(),
                        authorAvatar: "sap-icon://connect"
                    }
                ] 
            });

            // Lógica para mostrar la segunda columna
            var oLayout = this.byId("flexibleColumnLayout");
            oLayout.setLayout("TwoColumnsMidExpanded");

            // Ocultar el placeholder y mostrar la lista de mensajes
            this.byId("placeholderBox").setVisible(false);
            this.byId("messageList").setVisible(true);

            // Actualizar el título de la cabecera
            this.byId("detailChannelInfo").setText(sChannelName + " + 0 miembros");
        },

        // ====================================================
        // === FUNCIONES PARA EL DIÁLOGO DE CREAR CANAL (+) ===
        // ====================================================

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

        // ====================================================
        // === FUNCIONES PARA EL MENÚ POPOVER DEL CANAL (...) ===
        // ====================================================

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

        /**
         * REEMPLAZADO: Se llama al presionar "Configuración"
         */
        onChannelSettings: function () {
            this.byId("channelMenuPopover").close();
            this.onOpenChannelSettingsDialog(); // Llama a la nueva función
        },

        // ====================================================
        // === FUNCIONES PARA EL DIÁLOGO CONFIGURACIÓN CANAL ===
        // === (INTEGRADAS) ===
        // ====================================================

        onOpenChannelSettingsDialog: function () {
            var oView = this.getView();
            if (!this.byId("channelSettingsDialog")) {
                Fragment.load({
                    id: oView.getId(),
                    name: "com.inv.sapfioriwebchannels.view.ChannelSettingsDialog",
                    controller: this
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    oDialog.open();
                });
            } else {
                this.byId("channelSettingsDialog").open();
            }
        },

        onCloseChannelSettingsDialog: function () {
            this.byId("channelSettingsDialog").close();
        },

        onSaveChannelSettings: function () {
            var oUpdatedData = this.getView().getModel("selectedChannelModel").getData();
            MessageToast.show("Guardando cambios para: " + oUpdatedData.name);
            this.onCloseChannelSettingsDialog();
        },

        onDeleteChannel: function () {
            MessageToast.show("Acción: Eliminar canal (simulación)");
            this.onCloseChannelSettingsDialog();
        },

        onClearInput: function (oEvent) {
            oEvent.getSource().setValue("");
        },

        // ====================================================
        // === FUNCIONES PARA EL DIÁLOGO DE MIEMBROS ===
        // ====================================================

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

        // ====================================================
        // === FUNCIONES DE BÚSQUEDA (TODAS) ===
        // ====================================================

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

        /**
         * INTEGRADO: Filtra la lista de usuarios sugeridos en el diálogo de "Crear Canal".
         */
        onSearchAddMembers: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue");
            var aFilters = [];

            if (sQuery && sQuery.length > 0) {
                var oFilter = new Filter({
                    path: "FULLNAME", // Filtraremos por el nombre completo
                    operator: FilterOperator.Contains,
                    value1: sQuery,
                    caseSensitive: false
                });
                aFilters.push(oFilter);
            }

            // Obtener la lista por su ID
            var oList = this.byId("suggestedMembersList");
            
            // Aplicar el filtro
            if (oList) {
                oList.getBinding("items").filter(aFilters);
            }
        },

        // ====================================================
        // === FUNCIONES DE PERFIL DE USUARIO (AVATAR) ===
        // ====================================================

        onOpenUserDialog: function (oEvent) {
            var oView = this.getView();
            var oButton = oEvent.getSource(); 
            if (!this._pUserProfilePopover) {
                this._pUserProfilePopover = Fragment.load({
                    id: oView.getId(),
                    name: "com.inv.sapfioriwebchannels.view.UserProfilePopover",
                    controller: this
                }).then(function (oPopover) {
                    oView.addDependent(oPopover);
                    return oPopover;
                });
            }
            this._pUserProfilePopover.then(function(oPopover) {
                oPopover.openBy(oButton);
            });
        },

        onCloseProfilePopover: function () {
            this.byId("userProfilePopover").close();
        },

        onOpenEditProfile: function () {
            this.onCloseProfilePopover();
            var oUserDialog = this.byId("userDialog");
            if (oUserDialog) {
                oUserDialog.open();
            } else {
                MessageToast.show("Error: Fragmento 'userDialog' no encontrado.");
            }
        },

        onCloseUserDialog: function () {
            var oUserDialog = this.byId("userDialog");
            if (oUserDialog) {
                oUserDialog.close();
            }
        },

        // ====================================================
        // === OTRAS FUNCIONES (NOTIFICACIONES, DB) ===
        // ====================================================

        onChangeDatabase: function (oEvent) {
            var sDatabase = oEvent.getSource().getText();
            MessageToast.show("Seleccionaste: " + sDatabase);
        },

        onOpenNotifications: function (oEvent) {
            var oButton = oEvent.getSource();
            var oPopover = this.byId("notificationsPopover");
            if (oPopover) {
                oPopover.openBy(oButton);
            } else {
                MessageToast.show("Error: Fragmento 'notificationsPopover' no encontrado.");
            }
        }

    });
});