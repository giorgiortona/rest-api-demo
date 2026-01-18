const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');

/**
 * @swagger
 * tags:
 *   - name: Users Extra
 *     description: Extra endpoints (not required by the assignment spec)
 */

/**
 * @swagger
 * /users/demo:
 *   post:
 *     summary: (Extra) Create a demo user
 *     tags: [Users Extra]
 *     responses:
 *       201:
 *         description: Demo user created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
router.post('/demo', userController.createDemoUser);

/**
 * @swagger
 * /users:
 *   get:
 *     summary: (Extra) List users
 *     tags: [Users Extra]
 *     responses:
 *       200:
 *         description: Users list returned
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 additionalProperties: true
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
router.get('/', userController.listUsers);

/**
 * @swagger
 * /users/{userId}/vehicles:
 *   post:
 *     summary: (Extra) Create a vehicle for a user
 *     tags: [Users Extra]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User identifier
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             additionalProperties: true
 *           example:
 *             brand: "Tesla"
 *             type: "EV"
 *             model: "Model 3"
 *             releaseYear: 2022
 *             usableBatterySize: 55.0
 *             averageConsumption: 14.5
 *             currentBatteryCharge: 30.0
 *     responses:
 *       201:
 *         description: Vehicle created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       400:
 *         description: Invalid request (e.g., invalid userId or validation error)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
router.post('/:userId/vehicles', userController.createVehicleForUser);

/**
 * @swagger
 * /users/{userId}/vehicles:
 *   get:
 *     summary: (Extra) List vehicles of a user
 *     tags: [Users Extra]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User identifier
 *     responses:
 *       200:
 *         description: Vehicles list returned
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 additionalProperties: true
 *       400:
 *         description: Invalid userId
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
router.get('/:userId/vehicles', userController.listUserVehicles);

module.exports = router;
