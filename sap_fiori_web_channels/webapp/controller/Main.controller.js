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
                    // Carga los datos en el modelo. La vista se actualiza sola.
                    oChannelsModel.setData(data);
                })
                .catch(error => {
                    // Si algo falla (como el error de 'Negative' que vimos),
                    // se mostrará este mensaje junto con el error en la consola.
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
        // === FUNCIONES PARA EL DIÁLOGO DE CREAR CANAL ===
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
            this.getView().getModel("newChannelModel").setData({
                name: "",
                description: ""
            });
            // Quita cualquier estado de error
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

            // Si pasa la validación, quita el estado de error
            oChannelNameInput.setValueState("None");

            // --- Lógica de Creación ---
            // Aquí es donde harías un 'fetch' con método POST
            // para enviar oNewChannelData a tu backend (SAP CDS).
            
            console.log("Datos del nuevo canal a crear:", oNewChannelData);
            MessageToast.show("Canal '" + oNewChannelData.name + "' creado (simulación).");

            // Cierra el diálogo después de crear
            this.onCloseDialog();
        },

        // ====================================================
        // === FUNCIONES PARA EL MENÚ POPOVER DEL CANAL ===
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
            // Primero, cierra el Popover
            this.byId("channelMenuPopover").close();
            
            // Llama a la función para abrir el diálogo de Miembros
            this.onOpenMembersDialog();
        },

        /**
         * Se llama al presionar "Configuración"
         */
        onChannelSettings: function () {
            MessageToast.show("Acción: Configuración del canal");
            // Cierra el popover después de la acción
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

        // ====================================================
        // === FUNCIÓN DE BÚSQUEDA ===
        // ====================================================

        /**
         * Se llama cada vez que el usuario escribe en la barra de búsqueda.
         */
        onSearchChannels: function (oEvent) {
            // 1. Obtener el texto de la búsqueda
            var sQuery = oEvent.getParameter("newValue");

            // 2. Crear el array de filtros
            var aFilters = [];

            // 3. Añadir el filtro si hay texto
            //    Filtraremos por la propiedad "CHANNELNAME"
            if (sQuery && sQuery.length > 0) {
                var oFilter = new Filter({
                    path: "CHANNELNAME",
                    operator: FilterOperator.Contains,
                    value1: sQuery,
                    caseSensitive: false // No distinguir mayúsculas/minúsculas
                });
                aFilters.push(oFilter);
            }

            // 4. Obtener las dos listas
            var oChannelList = this.byId("channelList");
            var oSystemList = this.byId("systemList");

            // 5. Aplicar el filtro a ambas listas
            //    Si aFilters está vacío, se eliminan todos los filtros.
            oChannelList.getBinding("items").filter(aFilters);
            oSystemList.getBinding("items").filter(aFilters);
        },

        // ====================================================
        // === FUNCIONES PARA EL DIÁLOGO DE MIEMBROS (NUEVAS) ===
        // ====================================================

        /**
         * Filtra las listas de miembros y usuarios a agregar.
         */
        onSearchMembers: function (oEvent) {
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

            // Obtener ambas listas por su ID
            var oMembersList = this.byId("membersList");
            var oAddMembersList = this.byId("addMembersList");

            // Aplicar el filtro a las dos listas
            if (oMembersList) {
                oMembersList.getBinding("items").filter(aFilters);
            }
            if (oAddMembersList) {
                oAddMembersList.getBinding("items").filter(aFilters);
            }
        },

        /**
         * Placeholder - se llama al presionar "Agregar" en un usuario
         */
        onAddMember: function (oEvent) {
            // Obtener el contexto del usuario presionado
            var oUserContext = oEvent.getSource().getBindingContext("channelsModel");
            var sUserName = oUserContext.getProperty("FULLNAME");
            
            MessageToast.show("Agregando a " + sUserName + " (simulación)");
            
            // Lógica futura:
            // 1. Obtener el USERID: oUserContext.getProperty("USERID")
            // 2. Hacer un 'fetch' (POST) a tu backend para agregar el miembro
            // 3. Al tener éxito, refrescar los modelos de /members y /users
        }

    });
});
