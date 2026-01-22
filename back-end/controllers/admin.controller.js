// controllers/admin.controller.js
const fs = require('fs');
const path = require('path');
const db = require('../models');
const { Op } = require('sequelize');
const { makeErrorLog } = require('../utils/errorLog');

// Map status dataset
function mapStatus(raw) {
    if (!raw) return 'offline';
    const s = String(raw).toLowerCase();

    if (['available', 'free', 'open', 'operative'].includes(s)) return 'available';
    if (['charging', 'busy', 'in_use', 'occupied'].includes(s)) return 'charging';
    if (['reserved'].includes(s)) return 'reserved';
    if (['malfunction', 'error', 'fault', 'outoforder'].includes(s)) return 'malfunction';
    if (['offline', 'unknown', 'unavailable'].includes(s)) return 'offline';
    // fallback
    return 'offline';
}

// -------- HEALTHCHECK --------
exports.healthcheck = async (req, res) => {
    try {
        // prova connessione DB
        await db.sequelize.authenticate();

        const n_charge_points = await db.ChargingPoint.count();

        const n_charge_points_online = await db.ChargingPoint.count({
            where: { status: { [Op.in]: ['available', 'charging', 'reserved', 'malfunction'] } },
        });


        const n_charge_points_offline = await db.ChargingPoint.count({
            where: { status: 'offline' },
        });

        const config = db.sequelize.config || {};
        const database = config.database || "unknown";
        const username = config.username || "unknown";
        const host = config.host || "localhost";
        const port = config.port || 3306;
        
        const connectionString = `mysql://${username}@${host}:${port}/${database}`;

        const responseBody = {
            status: 'OK',
            dbconnection: connectionString,
            n_charge_points,
            n_charge_points_online,
            n_charge_points_offline,
        };

        return res.status(200).json(responseBody);

    } catch (err) {
            return res.status(400).json(makeErrorLog(req, 400, err.message, 'Healthcheck failed'));
    }

};

// -------- RESETPOINTS --------
exports.resetPoints = async (req, res) => {
    try {
        const filePath = path.join(__dirname, '../data/parts1234.json');

        if (!fs.existsSync(filePath)) {
            return res
                .status(500)
                .json(makeErrorLog(req, 500, new Error('Data file not found'), 'Internal server error'));
        }

        const rawData = fs.readFileSync(filePath, 'utf-8');
        const dataset = JSON.parse(rawData);

        const [provider] = await db.Provider.findOrCreate({
            where: { providerName: 'bestPowerGR' },
            defaults: { providerName: 'bestPowerGR' },
        });

        await db.sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
        await db.ChargingPoint.destroy({ where: {}, truncate: true });
        await db.ChargingProgram.destroy({ where: {}, truncate: true });
        await db.Station.destroy({ where: {}, truncate: true });
        await db.sequelize.query('SET FOREIGN_KEY_CHECKS = 1');

        const stationsToCreate = [];
        const pointsToCreate = [];

        dataset.forEach((loc) => {
            stationsToCreate.push({
                stationId: Number(loc.id),
                name: loc.name || `Station ${loc.id}`,
                lat: String(loc.latitude || 0),
                lon: String(loc.longitude || 0),
                location: loc.address || '',
                companyName: 'bestPowerGR',
                phoneNumber: loc.phoneNumber || '0000000000',
                stationModeratorId: 1,
                providerId: provider.providerId,
            });

            if (loc.stations) {
                loc.stations.forEach((st) => {
                    if (st.outlets) {
                        st.outlets.forEach((out) => {
                            pointsToCreate.push({
                                pointId: Number(out.id),
                                stationId: Number(loc.id),
                                status: mapStatus(out.status),
                                cap: Number(out.kilowatts || 0),
                                lat: String(loc.latitude || 0),
                                lon: String(loc.longitude || 0),
                                kwhprice: 0.59,
                            });
                        });
                    }
                });
            }
        });

        await db.Station.bulkCreate(stationsToCreate);
        await db.ChargingPoint.bulkCreate(pointsToCreate);

        const programsToCreate = stationsToCreate.map((s) => ({
            stationId: s.stationId,
            programName: 'Default',
            pricePerKwh: 0.59,
            bonusPointsPerKwh: 1.0,
        }));

        await db.ChargingProgram.bulkCreate(programsToCreate);

        return res.status(200).json({ status: 'OK' });
    } catch (err) {
        return res.status(500).json(makeErrorLog(req, 500, err.message, 'Reset failed'));
    }
};


// -------- ADDPOINTS --------
exports.addPoints = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json(makeErrorLog(req, 400, "Bad request", "No file uploaded"));
        }

        const content = req.file.buffer.toString("utf-8");
        const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

        if (lines.length < 2) {
            return res.status(400).json(makeErrorLog(req, 400, "Bad request", "CSV is empty"));
        }

        const header = lines.shift().toLowerCase().replace(/\s/g, "");
        if (header !== "pointid,stationid,status,cap,lat,lon") {
            return res.status(400).json(
                makeErrorLog(
                    req,
                    400,
                    "Bad request",
                    "CSV header must be: pointId,stationId,status,cap,lat,lon"
                )
            );
        }

        const points = [];
        for (const line of lines) {
            const parts = line.split(",").map(x => x.trim());
            if (parts.length !== 6) continue;

            const [pointId, stationId, status, cap, lat, lon] = parts;

            const pid = Number(pointId);
            const sid = Number(stationId);
            const c = Number(cap);

            if (!Number.isInteger(pid) || !Number.isInteger(sid) || Number.isNaN(c)) {
                continue;
            }

            points.push({
                pointId: pid,
                stationId: sid,
                status: mapStatus(status),
                cap: c,
                lat: String(lat),
                lon: String(lon),
                kwhprice: 0.59,
            });
        }

        if (points.length === 0) {
            return res.status(400).json(makeErrorLog(req, 400, "Bad request", "No valid rows found"));
        }

        await db.ChargingPoint.bulkCreate(points, {
            updateOnDuplicate: ["status", "cap", "lat", "lon", "kwhprice", "stationId"],
        });

        return res.status(200).json({ status: "OK", added: points.length });
    } catch (err) {
        return res.status(500).json(makeErrorLog(req, 500, err.message, "Add points failed"));
    }
};
