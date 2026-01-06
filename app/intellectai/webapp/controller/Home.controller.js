sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function(Controller, JSONModel, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("intellectai.controller.Home", {
        onInit: function() {
            // Initialize home view model
            var oViewModel = new JSONModel({
                currentQuery: "",
                hasResponse: false,
                generatedSQL: "",
                queryExplanation: "",
                recentQueries: [
                    {
                        question: "Show me total sales by region",
                        timestamp: "2 hours ago"
                    },
                    {
                        question: "List top 10 customers",
                        timestamp: "Yesterday"
                    },
                    {
                        question: "Average order value in 2024",
                        timestamp: "2 days ago"
                    }
                ]
            });
            this.getView().setModel(oViewModel);
        },

        onExampleClick: function(oEvent) {
            var oSource = oEvent.getSource();
            var oViewModel = this.getView().getModel();
            
            // Get the question text from the clicked example
            var sQuestion = oSource.getItems()[1].getItems()[0].getText();
            oViewModel.setProperty("/currentQuery", sQuestion);
            
            MessageToast.show("Example loaded. Click 'Generate SQL' to continue.");
        },

        onClearQuery: function() {
            var oViewModel = this.getView().getModel();
            oViewModel.setProperty("/currentQuery", "");
            oViewModel.setProperty("/hasResponse", false);
        },

        onGenerateSQL: function() {
            var oViewModel = this.getView().getModel();
            var sQuery = oViewModel.getProperty("/currentQuery");

            if (!sQuery || sQuery.trim() === "") {
                MessageBox.warning("Please enter a question first.");
                return;
            }

            // Simulate AI response (replace with actual API call)
            MessageToast.show("Generating SQL query...");
            
            setTimeout(function() {
                // Mock response
                oViewModel.setProperty("/generatedSQL", 
                    "SELECT region, SUM(sales_amount) as total_sales\n" +
                    "FROM sales_data\n" +
                    "WHERE sale_date >= DATE_SUB(CURDATE(), INTERVAL 3 MONTH)\n" +
                    "GROUP BY region\n" +
                    "ORDER BY total_sales DESC;"
                );
                
                oViewModel.setProperty("/queryExplanation",
                    "This query aggregates sales data by region for the last quarter. " +
                    "It uses SUM() to calculate total sales, filters by date using DATE_SUB(), " +
                    "groups results by region, and orders them by total sales in descending order."
                );
                
                oViewModel.setProperty("/hasResponse", true);
                MessageToast.show("SQL query generated successfully!");
            }, 1500);
        },

        onCopySQL: function() {
            var oViewModel = this.getView().getModel();
            var sSQL = oViewModel.getProperty("/generatedSQL");

            // Copy to clipboard
            navigator.clipboard.writeText(sSQL).then(function() {
                MessageToast.show("SQL copied to clipboard!");
            }).catch(function() {
                MessageToast.show("Failed to copy SQL");
            });
        },

        onExecuteQuery: function() {
            MessageToast.show("Executing query... (Feature coming soon)");
        },

        onSaveQuery: function() {
            MessageToast.show("Query saved! (Feature coming soon)");
        },

        onRecentQuerySelect: function(oEvent) {
            var oItem = oEvent.getParameter("listItem");
            var oContext = oItem.getBindingContext();
            var sQuestion = oContext.getProperty("question");
            
            var oViewModel = this.getView().getModel();
            oViewModel.setProperty("/currentQuery", sQuestion);
            
            MessageToast.show("Recent query loaded");
        }
    });
});