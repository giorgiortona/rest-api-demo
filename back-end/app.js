// app.js
const express = require('express');
const cors = require('cors');

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");

const adminRoutes = require('./routes/admin.routes');
const pointsRoutes = require('./routes/points.routes');
const pointRoutes = require('./routes/point.routes');
const chargingRoutes = require('./routes/charging.routes');
const pointstatusRoutes = require('./routes/pointstatus.routes');

const app = express();
const db = require('./models');

app.set('json spaces', 2); // pretty print JSON responses

// middleware
app.use(cors());
app.use(express.json());

//swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// test route
/**
 * @swagger
 * /ping:
 *   get:
 *     summary: Test endpoint (pong)
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Returns pong message
 */
app.get('/ping', (req, res) => {
    res.status(200).json({ message: 'pong' });
});

// DB ping route (via Sequelize)
/**
 * @swagger
 * /dbping:
 *   get:
 *     summary: Test DB connection
 *     tags: [System]
 *     responses:
 *       200:
 *         description: DB is reachable
 *       500:
 *         description: DB is not reachable
 */
app.get("/dbping", async (req, res) => {
  try {
    await db.sequelize.query("SELECT 1 AS ok");
    res.status(200).json({ ok: 1 });
  } catch (err) {
    res.status(500).json({
      error: "DB connection error",
      debuginfo: err.message,
    });
  }
});

// =======================
// API routes
// =======================
app.use('/api/admin', adminRoutes);
app.use('/api/points', pointsRoutes);
app.use('/api/point', pointRoutes);
app.use('/api/session', chargingRoutes);
app.use('/api/newsession', chargingRoutes);
app.use('/api/pointstatus', pointstatusRoutes);
app.use('/api', pointRoutes); // for /reserve and /updpoint


// 404 handler (ErrorLog format)
app.use((req, res) => {
  const now = new Date();
  const athensTime = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Athens" }));

  const timeref = `${athensTime.getFullYear()}-${String(athensTime.getMonth() + 1).padStart(2, "0")}-${String(
    athensTime.getDate()
  ).padStart(2, "0")} ${String(athensTime.getHours()).padStart(2, "0")}:${String(
    athensTime.getMinutes()
  ).padStart(2, "0")}`;

  res.status(404).json({
    call: req.originalUrl,
    timeref,
    originator: req.ip,
    return_code: 404,
    error: "Endpoint not found",
    debuginfo: "No matching route"
  });
});

module.exports = app;