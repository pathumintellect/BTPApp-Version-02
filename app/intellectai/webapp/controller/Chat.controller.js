sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "intellectai/service/ChatService"
], function(Controller, MessageToast, MessageBox, ChatService) {
    "use strict";

    return Controller.extend("intellectai.controller.Chat", {
        
        onInit: function() {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("chat").attachPatternMatched(this._onRouteMatched, this);
        },

        onAfterRendering: function() {
            this._addKeyboardEventsToInput();
        },

        _onRouteMatched: function(oEvent) {
            var sChatId = oEvent.getParameter("arguments").chat;
            var oModel = this.getView().getModel();
            var aChats = oModel.getProperty("/Chats") || [];
            
            var iChatIndex = -1;
            for (var i = 0; i < aChats.length; i++) {
                if (aChats[i].ID === sChatId) {
                    iChatIndex = i;
                    break;
                }
            }
            
            if (iChatIndex >= 0) {
                var sPath = "/Chats/" + iChatIndex;
                
                this.getView().bindElement({
                    path: sPath
                });
                
                setTimeout(function() {
                    var aMessages = oModel.getProperty(sPath + "/messages") || [];
                    var oWelcomeBox = this.byId("welcomeBox");
                    if (oWelcomeBox) {
                        oWelcomeBox.setVisible(aMessages.length === 0);
                    }
                    this._scrollToBottom();
                }.bind(this), 200);
            } else {
                MessageBox.error("Chat not found");
                this.getOwnerComponent().getRouter().navTo("home");
            }
        },

        formatWelcomeTitle: function(sDisplayName) {
            return "Hi " + (sDisplayName || "User") + ",";
        },

        formatGreeting: function() {
            var currentHour = new Date().getHours();
            if (currentHour < 12) {
                return "Good Morning!";
            } else if (currentHour < 17) {
                return "Good Afternoon!";
            } else {
                return "Good Evening!";
            }
        },

        formatMessageCount: function(aMessages) {
            return (aMessages || []).length;
        },

        formatSenderIcon: function(sSender) {
            return sSender === "user" ? "sap-icon://employee" : "sap-icon://lightbulb";
        },

        formatSenderColor: function(sSender) {
            return sSender === "user" ? "Accent6" : "Accent1";
        },

        formatSenderName: function(sSender) {
            return sSender === "user" ? "You" : "AI Assistant";
        },

        onStreamingEnabledChange: function(oEvent) {
            var bState = oEvent.getParameter("state");
            MessageToast.show("Streaming " + (bState ? "enabled" : "disabled"));
        },

        onDeleteChat: function() {
            MessageBox.confirm("Are you sure you want to delete this chat?", {
                title: "Delete Chat",
                onClose: function(oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        var oContext = this.getView().getBindingContext();
                        if (!oContext) {
                            return;
                        }
                        
                        var sPath = oContext.getPath();
                        var oModel = this.getView().getModel();
                        var aChats = oModel.getProperty("/Chats");
                        var iIndex = parseInt(sPath.split("/").pop());
                        
                        aChats.splice(iIndex, 1);
                        oModel.setProperty("/Chats", aChats);
                        
                        this.getOwnerComponent().getRouter().navTo("home");
                        MessageToast.show("Chat deleted");
                    }
                }.bind(this)
            });
        },

        onCloseDetailPress: function() {
            this.getOwnerComponent().getRouter().navTo("home");
        },

        onSendMessage: function() {
            var oInput = this.byId("newMessageInput");
            var sMessage = oInput.getValue();
            
            if (sMessage && sMessage.trim() !== "") {
                this._postMessage(sMessage);
                oInput.setValue("");
            }
        },

        _postMessage: function(sMessage) {
            if (!sMessage || sMessage.trim() === "") {
                return;
            }
            
            var oContext = this.getView().getBindingContext();
            if (!oContext) {
                MessageBox.error("No chat selected");
                return;
            }
            
            var sPath = oContext.getPath();
            var oModel = this.getView().getModel();
            var oChat = oModel.getProperty(sPath);
            
            if (!oChat.messages) {
                oChat.messages = [];
            }
            
            var aMessages = oChat.messages;
            
            var oUserMessage = {
                sender: "user",
                text: sMessage,
                createdAt: new Date().toLocaleTimeString()
            };
            
            aMessages.push(oUserMessage);
            oModel.setProperty(sPath + "/messages", aMessages);
            
            var oWelcomeBox = this.byId("welcomeBox");
            if (oWelcomeBox) {
                oWelcomeBox.setVisible(false);
            }
            
            var sShortTopic = sMessage.substring(0, 50);
            if (sMessage.length > 50) {
                sShortTopic += "...";
            }
            oModel.setProperty(sPath + "/topic", sShortTopic);
            
            setTimeout(function() {
                this._scrollToBottom();
            }.bind(this), 100);
            
            this._generateAIResponse(oChat, sMessage, sPath);
        },

       _generateAIResponse: function(oChat, sQuestion, sPath) {
    var oModel = this.getView().getModel();
    var bStreamingEnabled = oChat.streamingEnabled;
    
    if (bStreamingEnabled) {
        var aMessages = oModel.getProperty(sPath + "/messages") || [];
        
        var oAssistantMessage = {
            sender: "assistant",
            text: "",
            createdAt: new Date().toLocaleTimeString()
        };
        
        aMessages.push(oAssistantMessage);
        var iMessageIndex = aMessages.length - 1;
        oModel.setProperty(sPath + "/messages", aMessages);
        
        ChatService.generateSQLStream(
            oChat.ID,
            sQuestion,
            function(chunk) {
                var sCurrentText = oModel.getProperty(sPath + "/messages/" + iMessageIndex + "/text");
                oModel.setProperty(sPath + "/messages/" + iMessageIndex + "/text", sCurrentText + chunk);
                this._scrollToBottom();
            }.bind(this)
        ).then(function() {
            // Complete
        }).catch(function(error) {
            console.error("Streaming error:", error);
        });
        
    } else {
        // Non-streaming
        ChatService.generateSQL(oChat.ID, sQuestion, false)
            .then(function(response) {
                var aMessages = oModel.getProperty(sPath + "/messages") || [];
                
                // Format response
                var sResponse = response.explanation + "\n\n```sql\n" + response.sql + "\n```";
                
                var oAssistantMessage = {
                    sender: "assistant",
                    text: sResponse,
                    createdAt: new Date().toLocaleTimeString()
                };
                
                aMessages.push(oAssistantMessage);
                oModel.setProperty(sPath + "/messages", aMessages);
                
                setTimeout(function() {
                    this._scrollToBottom();
                }.bind(this), 100);
            }.bind(this))
            .catch(function(error) {
                console.error("SQL generation error:", error);
            });
    }
},


        _addKeyboardEventsToInput: function() {
            var oInput = this.byId("newMessageInput");
            if (!oInput) {
                return;
            }
            
            oInput.attachBrowserEvent("keydown", function(oEvent) {
                if (oEvent.key === "Enter" && (oEvent.ctrlKey || oEvent.metaKey)) {
                    var sValue = oInput.getValue();
                    if (sValue && sValue.trim() !== "") {
                        this._postMessage(sValue);
                        oInput.setValue("");
                        oEvent.preventDefault();
                    }
                }
            }.bind(this));
        },

        _scrollToBottom: function() {
            var oMarker = this.byId("listEndMarker");
            if (oMarker && oMarker.getDomRef()) {
                oMarker.getDomRef().scrollIntoView({ 
                    behavior: "smooth", 
                    block: "end" 
                });
            }
        }
    });
});