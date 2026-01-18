// back-end/routes/admin.routes.js
const express = require('express');
const multer = require('multer');
const router = express.Router();
const adminController = require('../controllers/admin.controller');

const upload = multer({ storage: multer.memoryStorage() });

/**
 * @swagger
 * tags:
 *   - name: Admin
 *     description: Administrative endpoints (required for automated tests)
 */

/**
 * @swagger
 * /admin/healthcheck:
 *   get:
 *     summary: End-to-end health check (User → API → DB)
 *     description: Verifies that the API and database connection work end-to-end.
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: Healthcheck OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: OK
 *                 dbconnection:
 *                   type: string
 *                   example: "mysql://root@localhost:3306/softeng2025"
 *                 n_charge_points:
 *                   type: integer
 *                   example: 120
 *                 n_charge_points_online:
 *                   type: integer
 *                   example: 95
 *                 n_charge_points_offline:
 *                   type: integer
 *                   example: 25
 *       500:
 *         description: DB connection error or unexpected server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorLog'
 */
router.get('/healthcheck', adminController.healthcheck);

/**
 * @swagger
 * /admin/resetpoints:
 *   post:
 *     summary: Reset all charging points using the provided sample dataset
 *     description: Resets the charging points table to the values of the sample dataset (required for tests).
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: Points reset successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: OK
 *       400:
 *         description: Invalid dataset format / invalid input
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
router.post('/resetpoints', adminController.resetPoints);

/**
 * @swagger
 * /admin/addpoints:
 *   post:
 *     summary: Add new charging points from CSV upload
 *     description: Adds charging points using a CSV file (multipart/form-data).
 *     tags: [Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Points added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: OK
 *       400:
 *         description: Invalid CSV / invalid dataset format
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
router.post('/addpoints', upload.single('file'), adminController.addPoints);

module.exports = router;
