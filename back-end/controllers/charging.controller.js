// back-end/controllers/charging.controller.js
const db = require('../models');
const { makeErrorLog } = require('../utils/errorLog');
const { sendFormattedResponse } = require('../utils/format');

const PROVIDER_NAME = 'bestPowerGR';

function formatTimeref(d) {
    if (!d || d === '1970-01-01 00:00') return '1970-01-01 00:00';
    const date = new Date(d);
    const pad = (n) => n.toString().padStart(2, '0');
    
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());

    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

exports.startCharging = async (req, res) => {
    try {
        const {
            userId,
            stationId,
            pointId,
            vehicleId,
            programId,
            protocol,
            paymentMethod,
            pointsToUse = 0,
        } = req.body;

        // Minimum validations
        if (
            !Number.isInteger(Number(userId)) ||
            !Number.isInteger(Number(stationId)) ||
            !Number.isInteger(Number(pointId)) ||
            !Number.isInteger(Number(vehicleId)) ||
            !Number.isInteger(Number(programId))
        ) {
            return res.status(400).json({ error: 'Invalid ids in request body' });
        }

        if (!protocol || !paymentMethod) {
            return res.status(400).json({ error: 'protocol and paymentMethod are required' });
        }

        // Check existence (bare minimum)
        const [user, vehicle, station, point, program] = await Promise.all([
            db.User.findByPk(userId),
            db.Vehicle.findByPk(vehicleId),
            db.Station.findByPk(stationId),
            db.ChargingPoint.findByPk(pointId),
            db.ChargingProgram.findByPk(programId),
        ]);

        if (!user) return res.status(404).json({ error: 'User not found' });
        if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
        if (!station) return res.status(404).json({ error: 'Station not found' });
        if (!point) return res.status(404).json({ error: 'ChargingPoint not found' });
        if (!program) return res.status(404).json({ error: 'ChargingProgram not found' });

        // Coerenza relazionale basilare
        if (point.stationId !== station.stationId) {
            return res.status(400).json({ error: 'ChargingPoint does not belong to the given Station' });
        }
        if (program.stationId !== station.stationId) {
            return res.status(400).json({ error: 'ChargingProgram does not belong to the given Station' });
        }
        if (vehicle.ownerId !== user.userId) {
            return res.status(400).json({ error: 'Vehicle does not belong to the given User' });
        }

        const session = await db.ChargingSession.create({
            userId,
            vehicleId,
            stationId,
            pointId,
            programId,
            protocol,
            paymentMethod,
            pointsToUse: Number(pointsToUse) || 0,
            startedOn: new Date(),
            // finishedOn null
            // energyKwh/totalCost/bonusPointsEarned rimangono a 0 finché non finisci
        });

        return res.status(201).json({
            sessionId: session.sessionId,
            startedOn: session.startedOn,
            userId: session.userId,
            vehicleId: session.vehicleId,
            stationId: session.stationId,
            pointId: session.pointId,
            programId: session.programId,
            protocol: session.protocol,
            paymentMethod: session.paymentMethod,
            pointsToUse: session.pointsToUse,
        });
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
};

exports.finishCharging = async (req, res) => {
    try {
        const sessionId = Number(req.params.sessionId);
        if (!Number.isInteger(sessionId)) {
            return res.status(400).json({ error: 'Invalid sessionId' });
        }

        const { energyKwh } = req.body;
        if (energyKwh === undefined || Number.isNaN(Number(energyKwh)) || Number(energyKwh) < 0) {
            return res.status(400).json({ error: 'energyKwh must be a non-negative number' });
        }

        const session = await db.ChargingSession.findByPk(sessionId);
        if (!session) return res.status(404).json({ error: 'Session not found' });
        if (session.finishedOn) return res.status(400).json({ error: 'Session already finished' });

        // recupero programma per prezzo e bonus
        const program = await db.ChargingProgram.findByPk(session.programId);
        if (!program) return res.status(500).json({ error: 'ChargingProgram missing for this session' });

        const e = Number(energyKwh);

        // DECIMAL => calcoli in Number (ok per ora); se vuoi precisione assoluta, facciamo Decimal.js più avanti
        const pricePerKwh = Number(program.pricePerKwh);
        const bonusPerKwh = Number(program.bonusPointsPerKwh);

        const totalCost = e * pricePerKwh;
        const bonusPointsEarned = e * bonusPerKwh;

        session.energyKwh = e;
        session.totalCost = totalCost;
        session.bonusPointsEarned = bonusPointsEarned;
        session.finishedOn = new Date();

        await session.save();

        return res.status(200).json({
            sessionId: session.sessionId,
            startedOn: session.startedOn,
            finishedOn: session.finishedOn,
            energyKwh: session.energyKwh,
            totalCost: session.totalCost,
            bonusPointsEarned: session.bonusPointsEarned,
            paymentMethod: session.paymentMethod,
            protocol: session.protocol,
            pointId: session.pointId,
            stationId: session.stationId,
            programId: session.programId,
            vehicleId: session.vehicleId,
            userId: session.userId,
        });
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
};

exports.getChargingHistoryForUser = async (req, res) => {
    try {
        const userId = Number(req.params.userId);
        if (!Number.isInteger(userId)) {
            return res.status(400).json({ error: 'Invalid userId' });
        }

        const sessions = await db.ChargingSession.findAll({
            where: { userId },
            attributes: [
                'sessionId',
                'startedOn',
                'finishedOn',
                'energyKwh',
                'pointId',
                'protocol',
                'paymentMethod',
                'bonusPointsEarned',
                'totalCost',
                'vehicleId',
                'stationId',
                'programId',
            ],
            order: [['sessionId', 'DESC']],
        });

        return res.status(200).json(sessions);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// ===== Helpers for ASSIGNMENT endpoints =====
const { Op } = require('sequelize');

function pad2(n) {
    return String(n).padStart(2, '0');
}

// spec format: "YYYY-MM-DD hh:mm"
function formatTS(d) {
if (!d || d === '1970-01-01 00:00' || new Date(d).getFullYear() <= 1970) {
        return '1970-01-01 00:00';
    }
    const date = new Date(d);
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

// parse "YYYYMMDD" to Date start/end of day (local)
function parseYYYYMMDD(s, endOfDay = false) {
    const str = String(s);
    if (!/^\d{8}$/.test(str)) return null;
    const y = Number(str.slice(0, 4));
    const m = Number(str.slice(4, 6));
    const d = Number(str.slice(6, 8));
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;

    if (endOfDay) return new Date(Date.UTC(y, m - 1, d, 23, 59, 59));
    return new Date(Date.UTC(y, m - 1, d, 0, 0, 0));
}

// ===== ASSIGNMENT: POST /newsession =====
// Spec: 200 with empty body on success.
exports.newSession = async (req, res) => {
    try {
        const {
            pointid,
            starttime,
            endtime,
            startsoc,
            endsoc,
            totalkwh,
            kwhprice,
            amount,
        } = req.body;

        const pid = Number(pointid);
        const point = await db.ChargingPoint.findByPk(pid);

        if (!point) {
            return res.status(404).json(makeErrorLog(req, 404, 'ChargingPoint not found'));
        }

            // find ANY program for this station (required by FK)
        const program = await db.ChargingProgram.findOne({
                where: { stationId: point.stationId },
                order: [['programId', 'ASC']],
            });

        if (!program) {
            return res.status(400).json(makeErrorLog(req, 400, 'No ChargingProgram exists for this station', 'Bad request'));
        }

// ensure user 1 exists (safe)
        await db.User.findOrCreate({
            where: { userId: 1 },
            defaults: {
                username: 'admin',
                passwordHash: 'admin_pass',
                fullName: 'Admin',
                email: 'admin@evcharge.gr',
                role: 'admin',
            },
        });

// ensure vehicle 1 exists (safe)
        await db.Vehicle.findOrCreate({
            where: { vehicleId: 1 },
            defaults: {
                ownerId: 1,
                brand: 'Default',
                type: 'EV',
                model: 'Default',
                releaseYear: 2020,
                usableBatterySize: 50.0,
                averageConsumption: 15.0,
                currentBatteryCharge: 20.0,
            },
        });

        await db.ChargingSession.create({
            userId: 1,
            vehicleId: 1,
            programId: program.programId,
            protocol: 'ASSIGNMENT',
            paymentMethod: 'CASH',

            stationId: point.stationId,
            pointId: pid,

            startedOn: new Date(starttime),
            finishedOn: new Date(endtime),

            startSoc: Number(startsoc),
            endSoc: Number(endsoc),
            kwhPrice: Number(kwhprice),
            energyKwh: Number(totalkwh),
            totalCost: Number(amount),

            bonusPointsEarned: 0,
            pointsToUse: 0,
        });


        return res.status(200).send();
    } catch (err) {
        return res.status(500).json(makeErrorLog(req, 500, err.message, 'Internal server error'));
    }
};

// ===== ASSIGNMENT: GET /sessions/:id/:from/:to =====
// Supporta ?format=json|csv.
exports.getSessionsForPoint = async (req, res) => {
    try {
        const pointId = Number(req.params.id);
        const from = parseYYYYMMDD(req.params.from, false);
        const to = parseYYYYMMDD(req.params.to, true);

        if (!from || !to) {
            return res.status(400).json({ error: 'from/to must be YYYYMMDD' });
        }

        const sessions = await db.ChargingSession.findAll({
            where: {
                pointId,
                startedOn: { [Op.gte]: from },
                finishedOn: { [Op.lte]: to },
            },
            order: [['startedOn', 'DESC']],
        });

        if (!sessions || sessions.length === 0) {
            return res.status(204).send();
        }

        const rows = sessions.map((s) => ({
            starttime: formatTS(new Date(s.startedOn)),
            endtime: formatTS(new Date(s.finishedOn)),
            startsoc: Number(s.startSoc ?? 0),
            endsoc: Number(s.endSoc ?? 0),
            totalkwh: Number(s.energyKwh),
            kwhprice: Number(s.kwhPrice ?? 0),
            amount: Number(s.totalCost),
        }));

        const fields = ['starttime', 'endtime', 'startsoc', 'endsoc', 'totalkwh', 'kwhprice', 'amount'];
        const format = (req.query.format || 'json').toLowerCase();
        return sendFormattedResponse(res, rows, req.query.format, fields);
    } catch (err) {
        return res.status(500).json(makeErrorLog(req, 500, 'Internal server error', err.message));
    }
};
