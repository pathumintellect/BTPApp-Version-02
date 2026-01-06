sap.ui.define([
    "sap/m/BusyDialog",
    "sap/m/MessageBox"
], function(BusyDialog, MessageBox) {
    "use strict";

    var ChatService = {
        
        generateSQL: function(chatId, question, streaming) {
            return new Promise(function(resolve, reject) {
                var url = "/api/nl2sql/generate";
                
                var oBusyDialog = new BusyDialog({
                    text: "Generating SQL query..."
                });
                oBusyDialog.open();
                
                jQuery.ajax({
                    url: url,
                    type: "POST",
                    contentType: "application/json",
                    dataType: "json",
                    data: JSON.stringify({
                        chatId: chatId,
                        question: question,
                        streaming: streaming
                    }),
                    success: function(response) {
                        oBusyDialog.close();
                        console.log("Backend response:", response);
                        
                        resolve({
                            sql: response.sql || "",
                            explanation: response.explanation || "No explanation provided",
                            success: response.success || false
                        });
                    },
                    error: function(xhr, status, error) {
                        oBusyDialog.close();
                        console.error("Backend error:", xhr, status, error);
                        
                        var errorMsg = "Failed to generate SQL";
                        if (xhr.responseJSON && xhr.responseJSON.detail) {
                            errorMsg = xhr.responseJSON.detail;
                        }
                        
                        MessageBox.error(errorMsg);
                        reject({ sql: "", explanation: errorMsg, success: false });
                    }
                });
            });
        },

        generateSQLStream: function(chatId, question, onChunk) {
            var that = this;
            return new Promise(function(resolve, reject) {
                that.generateSQL(chatId, question, false)
                    .then(function(response) {
                        var fullText = response.explanation + "\n\n```sql\n" + response.sql + "\n```";
                        var index = 0;
                        
                        var streamInterval = setInterval(function() {
                            if (index < fullText.length) {
                                if (onChunk) {
                                    onChunk(fullText.charAt(index));
                                }
                                index++;
                            } else {
                                clearInterval(streamInterval);
                                resolve();
                            }
                        }, 20);
                    })
                    .catch(reject);
            });
        },
        
        healthCheck: function() {
            return new Promise(function(resolve, reject) {
                jQuery.ajax({
                    url: "/api/health",
                    type: "GET",
                    dataType: "json",
                    success: function(response) {
                        console.log("Backend health:", response);
                        resolve(response);
                    },
                    error: function(xhr, status, error) {
                        console.error("Health check failed:", xhr, status, error);
                        reject(error);
                    }
                });
            });
        }
    };

    return ChatService;
});