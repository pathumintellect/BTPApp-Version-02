sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function(Controller, MessageToast) {
    "use strict";

    return Controller.extend("intellectai.controller.Chats", {
        
        onInit: function() {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("home").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function(oEvent) {
            var oList = this.byId("chatList");
            if (oList && oList.getBinding("items")) {
                oList.getBinding("items").refresh();
            }
        },

        onChatPress: function(oEvent) {
            var oItem = oEvent.getParameter("listItem");
            var oContext = oItem.getBindingContext();
            var sChatId = oContext.getProperty("ID");
            
            this.getOwnerComponent().getRouter().navTo("chat", {
                chat: sChatId
            });
        },

        onAddChat: function() {
            var oModel = this.getView().getModel();
            var aChats = oModel.getProperty("/Chats") || [];
            
            var sNewId = "chat_" + Date.now();
            var sTimestamp = new Date().toLocaleString();
            
            var oNewChat = {
                ID: sNewId,
                topic: "New Conversation",
                model: "Claude Sonnet 4",
                streamingEnabled: true,
                createdAt: sTimestamp,
                messages: []
            };
            
            aChats.unshift(oNewChat);
            oModel.setProperty("/Chats", aChats);
            
            MessageToast.show("New conversation created");
            
            this.getOwnerComponent().getRouter().navTo("chat", {
                chat: sNewId
            });
        }
    });
});