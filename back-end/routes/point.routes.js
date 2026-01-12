// back-end/routes/point.routes.js
const express = require('express');
const router = express.Router();
const pointController = require('../controllers/point.controller');

router.get('/:id', pointController.getPointById);
router.post('/reserve/:id/:minutes', pointController.reservePoint);
router.post('/updpoint/:id', pointController.updatePointStatus);


module.exports = router;
