const express = require('express');
const router = express.Router();
const pointstatusController = require('../controllers/pointstatus.controller');

router.get('/:pointid/:from/:to', pointstatusController.getPointStatusChanges);

module.exports = router;
