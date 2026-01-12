const express = require('express');
const router = express.Router();

const pointController = require('../controllers/point.controller');

// ASSIGNMENT endpoint EXACT
router.post('/updpoint/:id', pointController.updatePointStatus);

module.exports = router;
