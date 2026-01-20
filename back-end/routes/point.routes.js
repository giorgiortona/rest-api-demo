// back-end/routes/point.routes.js
const express = require('express');
const router = express.Router();
const pointController = require('../controllers/point.controller');

/**
 * @swagger
 * tags:
 *   - name: Point
 *     description: Single charging point details
 */

/**
 * @swagger
 * /point/{id}:
 *   get:
 *     summary: Get full details of a single charging point
 *     description: Returns all information for the specified point. CSV is not supported for this endpoint.
 *     tags: [Point]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Charging point ID
 *     responses:
 *       200:
 *         description: Point details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 providerName:
 *                   type: string
 *                   example: bestPowerGR
 *                 pointid:
 *                   type: integer
 *                   example: 123
 *                 lon:
 *                   type: string
 *                   example: "23.7321"
 *                 lat:
 *                   type: string
 *                   example: "37.9838"
 *                 status:
 *                   $ref: '#/components/schemas/StatusEnum'
 *                 cap:
 *                   type: number
 *                   example: 22
 *                 reservationendtime:
 *                   type: string
 *                   example: "1970-01-01 00:00"
 *                 kwhprice:
 *                   type: number
 *                   example: 0.25
 *       400:
 *         description: Invalid parameter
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
router.get('/:id', pointController.getPointById);

/**
 * NOTE:
 * These two routes are intentionally NOT documented in Swagger,
 * because the spec expects /reserve and /updpoint at root level.
 * Keeping them here doesn't break runtime but avoids confusing the Swagger spec.
 */
router.post('/reserve/:id/:minutes', pointController.reservePoint);
router.post('/reserve/:id', pointController.reservePoint);

router.post('/updpoint/:id', pointController.updatePointStatus);

module.exports = router;