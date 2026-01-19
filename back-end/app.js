// app.js
const express = require('express');
const cors = require('cors');

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");

const adminRoutes = require('./routes/admin.routes');
const userRoutes = require('./routes/user.routes');
const chargingRoutes = require('./routes/charging.routes');
const pointsRoutes = require('./routes/points.routes');
const pointRoutes = require('./routes/point.routes');
const pointstatusRoutes = require('./routes/pointstatus.routes');
const updpointRoutes = require('./routes/updpoint.routes');


const app = express();

const db = require('./models');

db.sequelize.authenticate()
  .then(() => console.log("DB CONNECTED"))
  .catch(err => console.error("DB ERROR:", err.message));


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

const pool = require("./db");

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
    const [rows] = await pool.query("SELECT 1 AS ok");
    res.status(200).json(rows[0]);
  } catch (err) {
    res.status(500).json({
      call: req.originalUrl,
      timeref: new Date().toISOString().slice(0, 16).replace("T", " "),
      originator: req.ip,
      return_code: 500,
      error: "DB connection error",
      debuginfo: err.message,
    });
  }
});

// =======================
// API routes (your prefix)
// =======================
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.use('/api', chargingRoutes);
app.use('/api/points', pointsRoutes);
app.use('/api/point', pointRoutes);
app.use('/api/pointstatus', pointstatusRoutes);

// =====================================
// ASSIGNMENT routes (no /api prefix)
// (so tests can hit the exact endpoints)
// =====================================
/*
app.use('/admin', adminRoutes);
app.use('/users', userRoutes); // opzionale, non rompe nulla
app.use('/', chargingRoutes);  // <-- IMPORTANT: /reserve, /newsession, /sessions live here
app.use('/points', pointsRoutes);
app.use('/point', pointRoutes);
app.use('/pointstatus', pointstatusRoutes);
app.use('/', updpointRoutes);
*/



// 404 handler (ErrorLog format)
app.use((req, res) => {
  const now = new Date();

  const timeref = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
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
