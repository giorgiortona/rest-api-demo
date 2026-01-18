const swaggerJSDoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "softeng2025-erasmus API",
      version: "1.0.0",
      description: "Swagger/OpenAPI documentation for the Erasmus project back-end",
    },
    servers: [
      { url: "http://localhost:9876", description: "Assignment endpoints (root)" },
      { url: "https://localhost:9876/api", description: "Spec base URL (/api)" }
    ],

    components: {
      schemas: {

        ErrorLog: {
          type: "object",
          properties: {
            call: { type: "string", example: "/api/points" },
            timeref: { type: "string", example: "2025-11-10 18:45" },
            originator: { type: "string", example: "127.0.0.1" },
            return_code: { type: "integer", example: 400 },
            error: { type: "string", example: "Invalid parameter" },
            debuginfo: { type: "string", example: "Status not allowed" }
          }
        },

        StatusEnum: {
          type: "string",
          enum: ["available", "charging", "reserved", "malfunction", "offline"]
        }

      }
    }
  },

  apis: ["./routes/*.js", "./app.js"]
};

module.exports = swaggerJSDoc(options);
