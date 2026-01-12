// back-end/routes/points.routes.js
const express = require('express');
const router = express.Router();
const pointsController = require('../controllers/points.controller');

router.get('/', pointsController.listPoints);

module.exports = router;
