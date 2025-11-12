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
            
            MessageToast.show("Canal seleccionado: " + sChannelName);
            
            // Lógica para mostrar la segunda columna
            var oLayout = this.byId("flexibleColumnLayout");
            oLayout.setLayout("TwoColumnsMidExpanded");

            // Ocultar el placeholder y mostrar la lista de mensajes (vacía por ahora)
            this.byId("placeholderBox").setVisible(false);
            this.byId("messageList").setVisible(true);

            // Actualizar el título de la cabecera
            this.byId("detailChannelInfo").setText(sChannelName + " + 0 miembros");
        },

        // ====================================================
        // === FUNCIONES PARA EL DIÁLOGO DE CREAR CANAL (+) ===
        // ====================================================

        /**
         * Abre el diálogo (Fragmento) para crear un canal.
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
            this.getView().getModel("newChannelModel").setData({ name: "", description: "" });
            var oChannelNameInput = this.byId("channelNameInput");
            if (oChannelNameInput) {
                oChannelNameInput.setValueState("None");
            }
            // Cierra el diálogo
            this.byId("createChannelDialog").close();
        },

        /**
         * Lógica para el botón "Crear canal" dentro del diálogo.
         */
        onCreateChannel: function () {
            var oNewChannelData = this.getView().getModel("newChannelModel").getData();
            var oChannelNameInput = this.byId("channelNameInput");

            // Validación simple
            if (!oNewChannelData.name || oNewChannelData.name.trim() === "") {
                MessageToast.show("Por favor, ingresa un nombre para el canal.");
                // Marca el campo de entrada como en error
                oChannelNameInput.setValueState("Error");
                oChannelNameInput.setValueStateText("El nombre es obligatorio.");
                return;
            }

            oChannelNameInput.setValueState("None");
            
            // Lógica de Creación (Simulación)
            console.log("Datos del nuevo canal a crear:", oNewChannelData);
            MessageToast.show("Canal '" + oNewChannelData.name + "' creado (simulación).");

            this.onCloseDialog();
        },

        // ====================================================
        // === FUNCIONES PARA EL MENÚ POPOVER DEL CANAL (...) ===
        // ====================================================

        /**
         * Abre el Popover con opciones del canal.
         */
        onOpenChannelMenu: function (oEvent) {
            var oView = this.getView();
            var oButton = oEvent.getSource(); // El botón "..." que se presionó

            // Cargar el fragmento del Popover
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

            // Abrir el popover "pegado" al botón
            this._pChannelMenuPopover.then(function(oPopover) {
                oPopover.openBy(oButton);
            });
        },

        /**
         * Se llama al presionar "Ver miembros"
         */
        onViewMembers: function () {
            this.byId("channelMenuPopover").close();
            this.onOpenMembersDialog(); // Llama a la función que abre el diálogo de miembros
        },

        /**
         * Se llama al presionar "Configuración"
         */
        onChannelSettings: function () {
            MessageToast.show("Acción: Configuración del canal");
            this.byId("channelMenuPopover").close();
        },

        // ====================================================
        // === FUNCIONES PARA EL DIÁLOGO DE MIEMBROS ===
        // ====================================================

        /**
         * Carga y abre el fragmento del diálogo de Miembros.
         */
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

        /**
         * Cierra el diálogo de Miembros (se llama desde el botón 'X').
         */
        onCloseMembersDialog: function () {
            this.byId("viewMembersDialog").close();
        },

        /**
         * Placeholder - se llama al presionar "Salir del canal"
         */
        onLeaveChannel: function () {
            MessageToast.show("Acción: Salir del canal");
            this.onCloseMembersDialog(); // Cierra el diálogo
        },
        
        /**
         * Placeholder - se llama al presionar "Agregar" en un usuario
         */
        onAddMember: function (oEvent) {
            var oUserContext = oEvent.getSource().getBindingContext("channelsModel");
            var sUserName = oUserContext.getProperty("FULLNAME");
            MessageToast.show("Agregando a " + sUserName + " (simulación)");
        },

        // ====================================================
        // === FUNCIONES DE BÚSQUEDA (GENERAL Y MIEMBROS) ===
        // ====================================================

        /**
         * Filtra las listas de Canales y Sistema.
         */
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

        /**
         * Filtra las listas de miembros y usuarios a agregar.
         */
        onSearchMembers: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue");
            var aFilters = [];

            if (sQuery && sQuery.length > 0) {
                var oFilter = new Filter({
                    path: "FULLNAME", // Filtramos por el nombre completo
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
        // === FUNCIONES DE PERFIL DE USUARIO (AVATAR) ===
        // ====================================================

        /**
         * Se llama al presionar el AVATAR.
         * Abre el Popover de Perfil (el de la imagen bonita).
         */
        onOpenUserDialog: function (oEvent) {
            var oView = this.getView();
            var oButton = oEvent.getSource(); // El Avatar que se presionó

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

        /**
         * Cierra el Popover de Perfil (botón "Cerrar").
         */
        onCloseProfilePopover: function () {
            this.byId("userProfilePopover").close();
        },

        /**
         * Se llama desde el Popover (botón "Editar Perfil").
         * Cierra el Popover y abre el Diálogo de Edición.
         */
        onOpenEditProfile: function () {
            // 1. Cierra el popover
            this.onCloseProfilePopover();

            // 2. Abre el diálogo de edición (id="userDialog")
            var oUserDialog = this.byId("userDialog");
            if (oUserDialog) {
                oUserDialog.open();
            } else {
                MessageToast.show("Error: Fragmento 'userDialog' no encontrado.");
            }
        },

        /**
         * Cierra el Diálogo de Edición (id="userDialog").
         */
        onCloseUserDialog: function () {
            var oUserDialog = this.byId("userDialog");
            if (oUserDialog) {
                oUserDialog.close();
            }
        },

        // ====================================================
        // === OTRAS FUNCIONES (NOTIFICACIONES, DB) ===
        // ====================================================

        /**
         * Cambiar base de datos desde el menú.
         */
        onChangeDatabase: function (oEvent) {
            var sDatabase = oEvent.getSource().getText();
            MessageToast.show("Seleccionaste: " + sDatabase);
        },

        /**
         * Abrir Popover de notificaciones.
         */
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