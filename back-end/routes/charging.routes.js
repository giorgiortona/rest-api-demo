// back-end/routes/charging.routes.js
const express = require('express');
const router = express.Router();
const chargingController = require('../controllers/charging.controller');

/**
 * @swagger
 * tags:
 *   - name: Charging
 *     description: Required endpoints for reservation and sessions (spec a–g)
 *   - name: Charging Extra
 *     description: Extra endpoints not required by the spec (optional)
 */

/**
 * =========================
 * EXTRA (optional endpoints)
 * =========================
 */

/**
 * @swagger
 * /start:
 *   post:
 *     summary: (Extra) Start a charging session
 *     tags: [Charging Extra]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             additionalProperties: true
 *     responses:
 *       201:
 *         description: Charging started
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       400:
 *         description: Invalid request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       404:
 *         description: Related entity not found (user/vehicle/station/point/program)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       500:
 *         description: Unexpected server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 */
router.post('/start', chargingController.startCharging);

/**
 * @swagger
 * /{sessionId}/finish:
 *   post:
 *     summary: (Extra) Finish a charging session
 *     tags: [Charging Extra]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Session ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               energyKwh:
 *                 type: number
 *                 example: 12.5
 *     responses:
 *       200:
 *         description: Charging finished
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       400:
 *         description: Invalid request (invalid id, already finished, invalid body)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       404:
 *         description: Session not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       500:
 *         description: Unexpected server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 */
router.post('/:sessionId/finish', chargingController.finishCharging);

/**
 * @swagger
 * /history/{userId}:
 *   get:
 *     summary: (Extra) Get charging history for a user
 *     tags: [Charging Extra]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     responses:
 *       200:
 *         description: Charging history returned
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
 *               additionalProperties: true
 *       500:
 *         description: Unexpected server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 */
router.get('/history/:userId', chargingController.getChargingHistoryForUser);

/**
 * =========================
 * REQUIRED (spec endpoints)
 * =========================
 */

/**
 * @swagger
 * /reserve/{id}/{minutes}:
 *   post:
 *     summary: Reserve a charging point for a given number of minutes
 *     description: >
 *       Reservation is allowed only when the point status is **available**.
 *       Maximum reservation duration is **60 minutes**.
 *     tags: [Charging]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Charging point ID
 *       - in: path
 *         name: minutes
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 60
 *         description: Reservation duration in minutes (max 60)
 *     responses:
 *       200:
 *         description: Reservation result (reserved or failed)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 pointid:
 *                   type: integer
 *                   example: 123
 *                 status:
 *                   type: string
 *                   enum: [reserved, failed]
 *                   example: reserved
 *                 reservationendtime:
 *                   type: string
 *                   example: "2025-11-10 19:00"
 *       500:
 *         description: Unexpected server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 */
router.post('/reserve/:id/:minutes', chargingController.reservePoint);

/**
 * @swagger
 * /reserve/{id}:
 *   post:
 *     summary: Reserve a charging point (default 30 minutes)
 *     description: >
 *       Same as /reserve/{id}/{minutes}, but if minutes is not provided,
 *       the reservation duration defaults to **30 minutes**.
 *       Maximum reservation duration is **60 minutes**.
 *     tags: [Charging]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Charging point ID
 *     responses:
 *       200:
 *         description: Reservation result (reserved or failed)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 pointid:
 *                   type: integer
 *                   example: 123
 *                 status:
 *                   type: string
 *                   enum: [reserved, failed]
 *                   example: failed
 *                 reservationendtime:
 *                   type: string
 *                   example: "1970-01-01 00:00"
 *       500:
 *         description: Unexpected server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 */
router.post('/reserve/:id', chargingController.reservePoint);

/**
 * @swagger
 * /newsession:
 *   post:
 *     summary: Create a new charging session (assignment endpoint)
 *     description: >
 *       Creates a new charging session for a point. On success,
 *       the API returns **200 with an empty body** (as specified).
 *     tags: [Charging]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pointid
 *               - starttime
 *               - endtime
 *               - startsoc
 *               - endsoc
 *               - totalkwh
 *               - kwhprice
 *               - amount
 *             properties:
 *               pointid:
 *                 type: integer
 *                 example: 123
 *               starttime:
 *                 type: string
 *                 example: "2025-11-10 18:00"
 *               endtime:
 *                 type: string
 *                 example: "2025-11-10 18:30"
 *               startsoc:
 *                 type: integer
 *                 example: 20
 *               endsoc:
 *                 type: integer
 *                 example: 80
 *               totalkwh:
 *                 type: number
 *                 example: 12.5
 *               kwhprice:
 *                 type: number
 *                 example: 0.25
 *               amount:
 *                 type: number
 *                 example: 3.12
 *     responses:
 *       200:
 *         description: Success (empty response body)
 *       400:
 *         description: Invalid input
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       404:
 *         description: ChargingPoint not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       500:
 *         description: Unexpected server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 */
router.post('/newsession', chargingController.newSession);

/**
 * @swagger
 * /sessions/{id}/{from}/{to}:
 *   get:
 *     summary: Get charging sessions for a point in a time period
 *     description: >
 *       Returns all charging sessions for the specified charging point
 *       between the given dates.
 *       Dates must be provided in **YYYYMMDD** format.
 *       Output format can be selected via **?format=json** or **?format=csv**.
 *     tags: [Charging]
 *     parameters:
 *       - in: path
 *         name: id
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
 *         description: Sessions returned (JSON or CSV)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   starttime:
 *                     type: string
 *                     example: "2025-11-10 10:00"
 *                   endtime:
 *                     type: string
 *                     example: "2025-11-10 11:15"
 *                   startsoc:
 *                     type: integer
 *                     example: 20
 *                   endsoc:
 *                     type: integer
 *                     example: 80
 *                   totalkwh:
 *                     type: number
 *                     example: 18.5
 *                   kwhprice:
 *                     type: number
 *                     example: 0.25
 *                   amount:
 *                     type: number
 *                     example: 4.63
 *           text/csv:
 *             schema:
 *               type: string
 *             example: |
 *               starttime,endtime,startsoc,endsoc,totalkwh,kwhprice,amount
 *               2025-11-10 10:00,2025-11-10 11:15,20,80,18.5,0.25,4.63
 *       204:
 *         description: Success but no content (no sessions in the given period)
 *       400:
 *         description: Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       500:
 *         description: Unexpected server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 */
router.get('/sessions/:id/:from/:to', chargingController.getSessionsForPoint);

module.exports = router;
