// controllers/admin.controller.js
const fs = require('fs');
const path = require('path');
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

// Mappa status dataset -> status ENUM progetto
function mapStatus(raw) {
    if (!raw) return 'offline';
    const s = String(raw).toLowerCase();

    if (['available', 'free', 'open'].includes(s)) return 'available';
    if (['charging', 'busy', 'in_use', 'occupied'].includes(s)) return 'charging';
    if (['reserved'].includes(s)) return 'reserved';
    if (['malfunction', 'error', 'fault'].includes(s)) return 'malfunction';
    if (['offline', 'unknown', 'unavailable'].includes(s)) return 'offline';

    // fallback sicuro
    return 'offline';
}

// -------- HEALTHCHECK (versione "vera", non mock) --------
exports.healthcheck = async (req, res) => {
    try {
        // prova connessione DB
        await db.sequelize.authenticate();

        const n_charge_points = await db.ChargingPoint.count();

        const n_charge_points_online = await db.ChargingPoint.count({
            where: { status: ['available', 'charging', 'reserved', 'malfunction'] },
        });

        const n_charge_points_offline = await db.ChargingPoint.count({
            where: { status: 'offline' },
        });

        const responseBody = {
            status: 'OK',
            dbconnection: process.env.DB_URL || "mysql://root@localhost:3306/softeng2025",
            n_charge_points,
            n_charge_points_online,
            n_charge_points_offline,
        };

        return res.status(200).json(responseBody);

    } catch (err) {
        const errorLog = {
            call: req.originalUrl,
            timeref: new Date().toISOString().slice(0, 16).replace('T', ' '),
            originator: req.ip,
            return_code: 400,
            error: "Bad request",
            debuginfo: err.message
        };

        return res.status(500).json(errorLog(req, 500, err));
    }
};

// -------- RESETPOINTS: inizializza da data/parts1234.json --------
// opzionale: ?limit=20 per importare solo i primi N (utile se il dataset è enorme)
exports.resetPoints = async (req, res) => {
    try {
        const limit = req.query.limit ? Number(req.query.limit) : null;

        const filePath = path.join(__dirname, '..', 'data', 'parts1234.json');
        const raw = fs.readFileSync(filePath, 'utf-8');
        const dataset = JSON.parse(raw);

        if (!Array.isArray(dataset)) {
            return res.status(400).json(errorLog(req, 400, new Error('Dataset must be an array'), 'Bad request'));
        }

        await db.sequelize.transaction(async (t) => {
            // pulizia (prima child poi parent)
            await db.PointStatusChange.destroy({ where: {}, transaction: t });
            await db.ChargingSession.destroy({ where: {}, transaction: t });
            await db.ChargingPoint.destroy({ where: {}, transaction: t });
            await db.Station.destroy({ where: {}, transaction: t });
            await db.ChargingProgram.destroy?.({ where: {}, transaction: t });

            const locations = limit ? dataset.slice(0, limit) : dataset;

            for (const loc of locations) {
                const stationId = Number(loc.id);
                const lat = loc.latitude ?? loc.lat ?? 0;
                const lon = loc.longitude ?? loc.lon ?? 0;
                const name = loc.name ? String(loc.name) : `Station ${stationId}`;

                // prendo un moderatorId esistente (il primo user nel DB)
                const moderator = await db.User.findOne({ transaction: t });
                if (!moderator) {
                    throw new Error('No users found in DB. Create at least one User to use as stationModeratorId.');
                }

                await db.Station.create(
                    {
                        stationId,
                        name,

                        // campi già presenti
                        lat: String(lat),
                        lon: String(lon),

                        // ✅ campi NOT NULL del tuo model Station
                        location: loc.address ? String(loc.address) : `Imported location ${stationId}`,
                        companyName: 'bestPowerGR',              // oppure loc.operatorName se esiste nel dataset
                        phoneNumber: '0000000000',              // se nel dataset c’è un telefono lo mettiamo dopo
                        stationModeratorId: moderator.userId,    // usa un user già presente
                        providerId: 1,                           // default (se hai una tabella provider vera, poi lo allineiamo)
                    },
                    { transaction: t }
                );


                const stations = Array.isArray(loc.stations) ? loc.stations : [];
                for (const st of stations) {
                    const outlets = Array.isArray(st.outlets) ? st.outlets : [];
                    for (const out of outlets) {
                        const pointId = Number(out.id);
                        const cap = Number(out.kilowatts ?? out.power ?? 0) || 0;
                        const status = mapStatus(out.status);
                        const reservationEndTime = status === 'reserved' ? new Date(Date.now() + 30*60*1000) : null;

                        await db.ChargingPoint.create(
                            {
                                pointId,
                                stationId,
                                status,
                                cap,
                                lat: String(lat),
                                lon: String(lon),
                                kwhprice: 0.59,
                                reservationEndTime,
                            },
                            { transaction: t }
                        );
                    }
                }
            }
        });

        return res.status(200).json({ status: 'OK' });
    } catch (err) {
        return res.status(500).json(errorLog(req, 500, err));
    }
};

// -------- ADDPOINTS: aggiunge (senza cancellare) da dataset --------
// opzionale: ?limit=20 aggiunge solo i primi N
exports.addPoints = async (req, res) => {
    try {
        const limit = req.query.limit ? Number(req.query.limit) : null;

        const filePath = path.join(__dirname, '..', 'data', 'parts1234.json');
        const raw = fs.readFileSync(filePath, 'utf-8');
        const dataset = JSON.parse(raw);

        if (!Array.isArray(dataset)) {
            return res.status(400).json(errorLog(req, 400, new Error('Dataset must be an array'), 'Bad request'));
        }

        const locations = limit ? dataset.slice(0, limit) : dataset;

        await db.sequelize.transaction(async (t) => {
            for (const loc of locations) {
                const stationId = Number(loc.id);
                const lat = loc.latitude ?? loc.lat ?? 0;
                const lon = loc.longitude ?? loc.lon ?? 0;
                const name = loc.name ? String(loc.name) : `Station ${stationId}`;

                // upsert station
                await db.Station.upsert(
                    {
                        stationId,
                        name,
                        lat: String(lat),
                        lon: String(lon),
                    },
                    { transaction: t }
                );

                const stations = Array.isArray(loc.stations) ? loc.stations : [];
                for (const st of stations) {
                    const outlets = Array.isArray(st.outlets) ? st.outlets : [];
                    for (const out of outlets) {
                        const pointId = Number(out.id);
                        const cap = Number(out.kilowatts ?? out.power ?? 0) || 0;
                        const status = mapStatus(out.status);

                        await db.ChargingPoint.upsert(
                            {
                                pointId,
                                stationId,
                                status,
                                cap,
                                lat: String(lat),
                                lon: String(lon),
                                kwhprice: 0.59,
                                reservationEndTime: null,
                            },
                            { transaction: t }
                        );
                    }
                }
            }
        });

        return res.status(200).json({ status: 'OK' });
    } catch (err) {
        return res.status(500).json(errorLog(req, 500, err));
    }
};