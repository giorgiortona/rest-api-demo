// back-end/routes/updpoint.routes.js
const express = require('express');
const router = express.Router();
const pointController = require('../controllers/point.controller');

/**
 * @swagger
 * tags:
 *   - name: UpdatePoint
 *     description: Update charging point status or price
 */

/**
 * @swagger
 * /updpoint/{id}:
 *   post:
 *     summary: Update charging point status or kWh price
 *     description: >
 *       Updates the status and/or kWh price of a charging point.
 *       At least one of **status** or **kwhprice** must be provided in the request body.
 *     tags: [UpdatePoint]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Charging point ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 $ref: '#/components/schemas/StatusEnum'
 *               kwhprice:
 *                 type: number
 *                 example: 0.25
 *           examples:
 *             updateStatus:
 *               summary: Update status only
 *               value:
 *                 status: available
 *             updatePrice:
 *               summary: Update price only
 *               value:
 *                 kwhprice: 0.30
 *             updateBoth:
 *               summary: Update status and price
 *               value:
 *                 status: charging
 *                 kwhprice: 0.28
 *     responses:
 *       200:
 *         description: Charging point updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 pointid:
 *                   type: integer
 *                   example: 123
 *                 status:
 *                   $ref: '#/components/schemas/StatusEnum'
 *                 kwhprice:
 *                   type: number
 *                   example: 0.28
 *       400:
 *         description: Invalid request body / DB error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorLog'
 *       404:
 *         description: Point not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorLog'
 *       500:
 *         description: Unexpected server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorLog'
 */

// ASSIGNMENT endpoint EXACT
router.post('/updpoint/:id', pointController.updatePointStatus);

module.exports = router;
