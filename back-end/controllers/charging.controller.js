const db = require('../models');
function nowTimeref() {
    return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

function errorLog(req, code, err, msg = 'Internal server error') {
    return {
        call: req.originalUrl,
        timeref: nowTimeref(),
        originator: req.ip,
        return_code: code,
        error: msg,
        debuginfo: err?.message || String(err),
    };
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

        // Validazioni minime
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

        // Check existence (minimo indispensabile)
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
exports.reservePoint = async (req, res) => {
    try {
        const pointId = Number(req.params.id);
        if (!Number.isInteger(pointId)) {
            return res.status(400).json({ error: 'Invalid pointId' });
        }

        let minutes = req.params.minutes !== undefined ? Number(req.params.minutes) : 30;
        if (Number.isNaN(minutes) || minutes <= 0) minutes = 30;
        if (minutes > 60) minutes = 60;

        const point = await db.ChargingPoint.findByPk(pointId);
        if (!point) {
            return res.status(404).json({
                pointid: pointId,
                status: 'failed',
                reservationendtime: '1970-01-01 00:00',
            });
        }

        if (point.status !== 'available') {
            return res.status(200).json({
                pointid: point.pointId,
                status: 'failed',
                reservationendtime: '1970-01-01 00:00',
            });
        }

        const end = new Date(Date.now() + minutes * 60 * 1000);

        point.status = 'reserved';
        point.reservationEndTime = end;
        await point.save();

        // format "YYYY-MM-DD hh:mm"
        const pad = (n) => String(n).padStart(2, '0');
        const yyyy = end.getFullYear();
        const mm = pad(end.getMonth() + 1);
        const dd = pad(end.getDate());
        const hh = pad(end.getHours());
        const min = pad(end.getMinutes());
        const formatted = `${yyyy}-${mm}-${dd} ${hh}:${min}`;

        return res.status(200).json({
            pointid: point.pointId,
            status: 'reserved',
            reservationendtime: formatted,
        });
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
    const yyyy = d.getFullYear();
    const mm = pad2(d.getMonth() + 1);
    const dd = pad2(d.getDate());
    const hh = pad2(d.getHours());
    const mi = pad2(d.getMinutes());
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

// parse "YYYYMMDD" to Date start/end of day (local)
function parseYYYYMMDD(s, endOfDay = false) {
    const str = String(s);
    if (!/^\d{8}$/.test(str)) return null;
    const y = Number(str.slice(0, 4));
    const m = Number(str.slice(4, 6));
    const d = Number(str.slice(6, 8));
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;

    return endOfDay
        ? new Date(y, m - 1, d, 23, 59, 59, 999)
        : new Date(y, m - 1, d, 0, 0, 0, 0);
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
        if (!Number.isInteger(pid)) {
            return res.status(400).json({ error: 'Invalid pointid' });
        }

        if (typeof starttime !== 'string' || typeof endtime !== 'string') {
            return res.status(400).json({ error: 'starttime and endtime must be strings' });
        }

        const st = new Date(starttime);
        const et = new Date(endtime);
        if (Number.isNaN(st.getTime()) || Number.isNaN(et.getTime()) || et < st) {
            return res.status(400).json({ error: 'Invalid starttime/endtime' });
        }

        const ss = Number(startsoc);
        const es = Number(endsoc);
        if (!Number.isInteger(ss) || !Number.isInteger(es) || ss < 0 || ss > 100 || es < 0 || es > 100) {
            return res.status(400).json({ error: 'startsoc/endsoc must be integers 0..100' });
        }

        const kwh = Number(totalkwh);
        const price = Number(kwhprice);
        const am = Number(amount);
        if ([kwh, price, am].some((x) => Number.isNaN(x) || x < 0)) {
            return res.status(400).json({ error: 'totalkwh/kwhprice/amount must be non-negative numbers' });
        }

        const point = await db.ChargingPoint.findByPk(pid);
        if (!point) {
            return res.status(404).json({ error: 'ChargingPoint not found' });
        }
        // prendo un program valido per quella station, così non esplodono le FK
        const anyProgram = await db.ChargingProgram.findOne({
            where: { stationId: point.stationId },
            order: [['programId', 'ASC']],
        });

        if (!anyProgram) {
            return res.status(400).json({ error: 'No ChargingProgram exists for this station' });
        }

        /**
         * IMPORTANTISSIMO:
         * Il tuo modello ChargingSession ha campi NOT NULL (userId, vehicleId, programId, protocol, paymentMethod).
         * /newsession non li fornisce.
         * Quindi usiamo placeholder.
         * Assicurati che esistano record con ID=1 (User, Vehicle, ChargingProgram) se hai vincoli FK.
         */
        await db.ChargingSession.create({
            userId: 1,
            vehicleId: 1,
            programId: anyProgram.programId,
            protocol: 'ASSIGNMENT',
            paymentMethod: 'CASH',

            stationId: point.stationId,
            pointId: pid,

            startedOn: st,
            finishedOn: et,

            // questi 3 li hai appena aggiunti al model/db:
            startSoc: ss,
            endSoc: es,
            kwhPrice: price,

            energyKwh: kwh,
            totalCost: am,

            bonusPointsEarned: 0,
            pointsToUse: 0,
        });

        return res.status(200).send(); // body vuoto
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// ===== ASSIGNMENT: GET /sessions/:id/:from/:to =====
// Supporta ?format=json|csv. Se vuoto -> 204.
exports.getSessionsForPoint = async (req, res) => {
    try {
        const pointId = Number(req.params.id);
        if (!Number.isInteger(pointId)) {
            return res.status(400).json(
                errorLog(req, 400, new Error('Invalid point id'), 'Bad request')
            );
        }

        const from = parseYYYYMMDD(req.params.from, false);
        const to = parseYYYYMMDD(req.params.to, true);
        if (!from || !to) {
            return res.status(400).json({ error: 'from/to must be YYYYMMDD' });
        }

        const format = String(req.query.format || 'json').toLowerCase();
        if (format !== 'json' && format !== 'csv') {
            return res.status(400).json({ error: 'format must be json or csv' });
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

        if (format === 'json') {
            return res.status(200).json(rows);
        }

        // CSV
        res.set('Content-Type', 'text/csv; charset=utf-8');
        const header = 'starttime,endtime,startsoc,endsoc,totalkwh,kwhprice,amount';
        const body = rows
            .map((r) => `${r.starttime},${r.endtime},${r.startsoc},${r.endsoc},${r.totalkwh},${r.kwhprice},${r.amount}`)
            .join('\n');

        return res.status(200).send(`${header}\n${body}\n`);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
