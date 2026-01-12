// routes/admin.routes.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');

// GET /api/admin/healthcheck
router.get('/healthcheck', adminController.healthcheck);
router.post('/resetpoints', adminController.resetPoints);
router.post('/addpoints', adminController.addPoints);

module.exports = router;
