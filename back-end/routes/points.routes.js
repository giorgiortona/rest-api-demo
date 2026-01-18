// back-end/routes/points.routes.js
const express = require('express');
const router = express.Router();
const pointsController = require('../controllers/points.controller');

/**
 * @swagger
 * tags:
 *   - name: Points
 *     description: List of charging points (supports JSON/CSV)
 */

/**
 * @swagger
 * /points:
 *   get:
 *     summary: Get list of charging points
 *     description: >
 *       Returns all charging points. If **status** is provided, only points with that status are returned.
 *       Output format can be selected via **?format=json** or **?format=csv**.
 *       Default for API is **json**.
 *     tags: [Points]
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           $ref: '#/components/schemas/StatusEnum'
 *         description: Filter by point status (available, charging, reserved, malfunction, offline)
 *       - in: query
 *         name: format
 *         required: false
 *         schema:
 *           type: string
 *           enum: [json, csv]
 *           default: json
 *         description: Output format (json or csv). Default is json for API.
 *     responses:
 *       200:
 *         description: Points returned (JSON or CSV)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   providerName:
 *                     type: string
 *                     example: "bestPowerGR"
 *                   pointid:
 *                     type: integer
 *                     example: 123
 *                   lon:
 *                     type: string
 *                     example: "23.7321"
 *                   lat:
 *                     type: string
 *                     example: "37.9838"
 *                   status:
 *                     $ref: '#/components/schemas/StatusEnum'
 *                   cap:
 *                     type: number
 *                     example: 22
 *           text/csv:
 *             schema:
 *               type: string
 *             example: |
 *               providerName,pointid,lon,lat,status,cap
 *               bestPowerGR,123,23.7321,37.9838,available,22
 *       401:
 *         description: Invalid status enumeration (as implemented)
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
router.get('/', pointsController.listPoints);

module.exports = router;
