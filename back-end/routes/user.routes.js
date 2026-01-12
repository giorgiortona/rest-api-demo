const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');

router.post('/demo', userController.createDemoUser);
router.get('/', userController.listUsers);

router.post('/:userId/vehicles', userController.createVehicleForUser);
router.get('/:userId/vehicles', userController.listUserVehicles);

module.exports = router;
