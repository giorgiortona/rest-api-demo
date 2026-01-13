// routes/admin.routes.js
const express = require('express');
const multer = require('multer');
const router = express.Router();
const adminController = require('../controllers/admin.controller');

const upload = multer({ storage: multer.memoryStorage() });

// GET /api/admin/healthcheck
router.get('/healthcheck', adminController.healthcheck);
router.post('/resetpoints', adminController.resetPoints);
router.post('/addpoints', upload.single('file'), adminController.addPoints);

module.exports = router;
