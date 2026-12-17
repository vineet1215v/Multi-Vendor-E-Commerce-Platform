import swaggerJsdoc from "swagger-jsdoc";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
  swaggerDefinition: {
    openapi: "3.0.0",

    info: {
      title: "Multi-Vendor E-Commerce API",
      version: "1.0.0",
      description: "API documentation for our e-commerce platform"
    },

    servers: [
      {
        url: "http://localhost:5000",
        description: "Development server"
      }
    ]
  },

  apis: [path.join(__dirname, "../routes/*.js").replace(/\\/g, "/")]
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;