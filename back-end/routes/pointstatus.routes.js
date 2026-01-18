// back-end/routes/pointstatus.routes.js
const express = require('express');
const router = express.Router();
const pointstatusController = require('../controllers/pointstatus.controller');

/**
 * @swagger
 * tags:
 *   - name: PointStatus
 *     description: Charging point status change history
 */

/**
 * @swagger
 * /pointstatus/{pointid}/{from}/{to}:
 *   get:
 *     summary: Get charging point status changes in a time period
 *     description: >
 *       Returns all status changes for the specified charging point between the given dates.
 *       Dates must be provided in **YYYYMMDD** format.
 *       Output format can be selected via **?format=json** or **?format=csv**.
 *     tags: [PointStatus]
 *     parameters:
 *       - in: path
 *         name: pointid
 *         required: true
 *         schema:
 *           type: integer
 *         description: Charging point ID
 *       - in: path
 *         name: from
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9]{8}$'
 *           example: "20251101"
 *         description: Start date (YYYYMMDD)
 *       - in: path
 *         name: to
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9]{8}$'
 *           example: "20251130"
 *         description: End date (YYYYMMDD)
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
 *         description: Status changes returned (JSON or CSV)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   timeref:
 *                     type: string
 *                     example: "2025-11-10 18:45"
 *                   old_state:
 *                     $ref: '#/components/schemas/StatusEnum'
 *                   new_state:
 *                     $ref: '#/components/schemas/StatusEnum'
 *           text/csv:
 *             schema:
 *               type: string
 *             example: |
 *               timeref,old_state,new_state
 *               2025-11-10 18:45,available,reserved
 *       204:
 *         description: Success but no content (no status changes in the given period)
 *       400:
 *         description: Invalid parameters / DB error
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
router.get('/:pointid/:from/:to', pointstatusController.getPointStatusChanges);

module.exports = router;
