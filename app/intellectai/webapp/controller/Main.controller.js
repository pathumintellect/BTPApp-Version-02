sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function(Controller, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("intellectai.controller.Main", {
        
        onInit: function() {
            this._oRouter = this.getOwnerComponent().getRouter();
        },

        onSideNavButtonPress: function() {
            var oModel = this.getView().getModel();
            var bExpanded = oModel.getProperty("/sideNavigationExpanded");
            oModel.setProperty("/sideNavigationExpanded", !bExpanded);
        },

        onNavigationItemSelect: function(oEvent) {
            var oItem = oEvent.getParameter("item");
            var sKey = oItem.getKey();

            switch(sKey) {
                case "home":
                    this._oRouter.navTo("home");
                    break;
                case "history":
                    MessageToast.show("Query History - Coming Soon");
                    break;
                case "saved":
                    MessageToast.show("Saved Queries - Coming Soon");
                    break;
                case "schema":
                    MessageToast.show("Database Schema - Coming Soon");
                    break;
                case "analytics":
                    MessageToast.show("Analytics Dashboard - Coming Soon");
                    break;
                case "settings":
                    MessageToast.show("Settings - Coming Soon");
                    break;
                case "help":
                    MessageToast.show("Help & Documentation - Coming Soon");
                    break;
                default:
                    break;
            }
        },

        onUserMenuPress: function(oEvent) {
            var oButton = oEvent.getSource();
            
            if (!this._oUserPopover) {
                this._oUserPopover = sap.ui.xmlfragment(
                    "userPopoverId",
                    "intellectai.fragment.UserPopover",
                    this
                );
                this.getView().addDependent(this._oUserPopover);
            }

            this._oUserPopover.openBy(oButton);
        },

        onThemeToggle: function() {
            var oModel = this.getView().getModel();
            var bCurrentTheme = oModel.getProperty("/isDarkTheme");
            var bNewTheme = !bCurrentTheme;
            
            oModel.setProperty("/isDarkTheme", bNewTheme);

            if (bNewTheme) {
                sap.ui.getCore().applyTheme("sap_horizon_dark");
                MessageToast.show("Dark theme applied");
            } else {
                sap.ui.getCore().applyTheme("sap_horizon");
                MessageToast.show("Light theme applied");
            }
        },

        onProfilePress: function() {
            MessageToast.show("Profile - Coming Soon");
            this._closeUserPopover();
        },

        onPreferencesPress: function() {
            MessageToast.show("Preferences - Coming Soon");
            this._closeUserPopover();
        },

        onLogoutPress: function() {
            this._closeUserPopover();
            MessageBox.confirm("Are you sure you want to logout?", {
                title: "Confirm Logout",
                onClose: function(oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        MessageToast.show("Logging out...");
                    }
                }
            });
        },

        _closeUserPopover: function() {
            if (this._oUserPopover) {
                this._oUserPopover.close();
            }
        }
    });
});