const express = require('express');
const router = express.Router();
const chargingController = require('../controllers/charging.controller');

router.post('/start', chargingController.startCharging);
router.post('/:sessionId/finish', chargingController.finishCharging);
router.get('/history/:userId', chargingController.getChargingHistoryForUser);
router.post('/reserve/:id/:minutes', chargingController.reservePoint);
router.post('/reserve/:id', chargingController.reservePoint);
router.post('/newsession', chargingController.newSession);
router.get('/sessions/:id/:from/:to', chargingController.getSessionsForPoint);


module.exports = router;
