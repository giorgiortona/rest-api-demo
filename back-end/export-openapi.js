const fs = require("fs");
const path = require("path");

const swaggerSpec = require("./swagger");

const outDir = path.join(__dirname, "documentation");
const outFile = path.join(outDir, "openapi.json");

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

fs.writeFileSync(outFile, JSON.stringify(swaggerSpec, null, 2), "utf-8");

console.log("OpenAPI spec written to:", outFile);
