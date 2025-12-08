// app.js
const express = require('express');
const cors = require('cors');

// import routes
const adminRoutes = require('./routes/admin.routes');

const app = express();

// middleware generali
app.use(cors());
app.use(express.json());

// rotta di test (così tieni anche il ping)
app.get('/ping', (req, res) => {
    res.status(200).json({ message: 'pong' });
});

// route di base per l'API (baseURL = /api)
app.use('/api/admin', adminRoutes);

// 404 handler (se nessuna route ha risposto)
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

module.exports = app;
