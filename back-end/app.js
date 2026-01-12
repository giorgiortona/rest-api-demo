// app.js
const express = require('express');
const cors = require('cors');

const adminRoutes = require('./routes/admin.routes');
const userRoutes = require('./routes/user.routes');
const chargingRoutes = require('./routes/charging.routes');
const pointsRoutes = require('./routes/points.routes');
const pointRoutes = require('./routes/point.routes');
const pointstatusRoutes = require('./routes/pointstatus.routes');
const updpointRoutes = require('./routes/updpoint.routes');


const app = express();

// middleware
app.use(cors());
app.use(express.json());

// test route
app.get('/ping', (req, res) => {
    res.status(200).json({ message: 'pong' });
});

// =======================
// API routes (your prefix)
// =======================
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.use('/api/charging', chargingRoutes);
app.use('/api/points', pointsRoutes);
app.use('/api/point', pointRoutes);
app.use('/api/pointstatus', pointstatusRoutes);

// =====================================
// ASSIGNMENT routes (no /api prefix)
// (so tests can hit the exact endpoints)
// =====================================
app.use('/admin', adminRoutes);
app.use('/users', userRoutes); // opzionale, non rompe nulla
app.use('/', chargingRoutes);  // <-- IMPORTANT: /reserve, /newsession, /sessions live here
app.use('/points', pointsRoutes);
app.use('/point', pointRoutes);
app.use('/pointstatus', pointstatusRoutes);
app.use('/', updpointRoutes);


// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

module.exports = app;
