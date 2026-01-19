// controllers/admin.controller.js
const fs = require('fs');
const path = require('path');
const db = require('../models');
const { Op } = require('sequelize');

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
            return res.status(400).json(errorLog(req, 400, "Bad request", err.message));
    }

};

exports.resetPoints = async (req, res) => {
    try {
        const filePath = path.join(__dirname, '../data/parts1234.json');

        if (!fs.existsSync(filePath)) {
            return res.status(500).json(errorLog(req, 500, new Error('Data file not found'), 'Internal server error'));
        }

        const rawData = fs.readFileSync(filePath, 'utf-8');
        const dataset = JSON.parse(rawData);

        await db.sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
        await db.ChargingPoint.destroy({ where: {}, truncate: true});
        await db.Station.destroy({ where: {}, truncate: true});
        await db.sequelize.query('SET FOREIGN_KEY_CHECKS = 1');

        const stationsToCreate = [];
        const pointsToCreate = [];

        dataset.forEach(loc => {
            stationsToCreate.push({
                stationId: Number(loc.id),
                name: loc.name || `Station ${loc.id}`,
                lat: String(loc.latitude || 0),
                lon: String(loc.longitude || 0),
                location: loc.address || "",
                companyName: 'bestPowerGR',
                phoneNumber: loc.phoneNumber || '0000000000',
                stationModeratorId: 1,
                providerId: 1
            });

            if (loc.stations) {
                loc.stations.forEach(st => {
                    if (st.outlets) {
                        st.outlets.forEach(out => {
                            pointsToCreate.push({
                                pointId: Number(out.id),
                                stationId: Number(loc.id),
                                status: out.status === 'Operative' ? 'available' : 'offline',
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

        return res.status(200).json({ status: 'OK' });
    } catch (err) {
        return res.status(500).json(errorLog(req, 500, err, "Reset failed"));
    }
};


// -------- ADDPOINTS: aggiunge (senza cancellare) da dataset --------
// supporta: CSV multipart (req.file) oppure fallback su parts1234.json
exports.addPoints = async (req, res) => {
    try {
        const limit = req.query.limit ? Number(req.query.limit) : null;

        let dataset;

        // 1) Se arriva un file CSV: parsalo
        if (req.file && req.file.buffer) {
            const csvText = req.file.buffer.toString('utf-8');
            dataset = parseAddPointsCsv(csvText); // -> array di loc come nel JSON
        } else {
            // 2) fallback: JSON locale come prima
            const filePath = path.join(__dirname, '..', 'data', 'parts1234.json');
            const raw = fs.readFileSync(filePath, 'utf-8');
            dataset = JSON.parse(raw);
        }

        if (!Array.isArray(dataset)) {
            return res
                .status(400)
                .json(errorLog(req, 400, new Error('Dataset must be an array'), 'Bad request'));
        }

        const locations = limit ? dataset.slice(0, limit) : dataset;

        await db.sequelize.transaction(async (t) => {
            const moderator = await db.User.findOne({ transaction: t });
            if (!moderator) {
                throw new Error('No users found in DB. Create at least one User to use as stationModeratorId.');
            }

            const [providerRow] = await db.Provider.findOrCreate({
                where: { providerName: 'bestPowerGR' },
                defaults: { providerName: 'bestPowerGR' },
                transaction: t,
            });

            for (const loc of locations) {
                const stationId = Number(loc.id);
                const lat = loc.latitude ?? loc.lat ?? 0;
                const lon = loc.longitude ?? loc.lon ?? 0;
                const name = loc.name ? String(loc.name) : `Station ${stationId}`;

                await db.Station.upsert(
                    {
                        stationId,
                        name,
                        lat: String(lat),
                        lon: String(lon),
                        location: loc.address ? String(loc.address) : `Imported location ${stationId}`,
                        companyName: 'bestPowerGR',
                        phoneNumber: '0000000000',
                        stationModeratorId: moderator.userId,
                        providerId: providerRow.providerId,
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

// ---------------- CSV parser minimale ----------------
// CSV atteso: header con colonne tipo:
// id,latitude,longitude,name,address,stations
// dove "stations" è una stringa JSON (es. "[{""outlets"":[{...}]}]")
function parseAddPointsCsv(csvText) {
    const lines = csvText
        .split(/\r?\n/)
        .map(l => l.trim())
        .filter(Boolean);

    if (lines.length < 2) return [];

    const headers = splitCsvLine(lines[0]).map(h => h.trim());
    const idx = (name) => headers.indexOf(name);

    const iId = idx('id');
    const iLat = idx('latitude');
    const iLon = idx('longitude');
    const iName = idx('name');
    const iAddr = idx('address');
    const iStations = idx('stations');

    if (iId === -1 || iStations === -1) {
        throw new Error('CSV missing required columns: id, stations');
    }

    const out = [];
    for (let k = 1; k < lines.length; k++) {
        const cols = splitCsvLine(lines[k]);
        const id = cols[iId];

        const latitude = iLat !== -1 ? Number(cols[iLat]) : 0;
        const longitude = iLon !== -1 ? Number(cols[iLon]) : 0;
        const name = iName !== -1 ? cols[iName] : undefined;
        const address = iAddr !== -1 ? cols[iAddr] : undefined;

        let stations = [];
        if (iStations !== -1 && cols[iStations]) {
            try {
                stations = JSON.parse(cols[iStations]);
            } catch (e) {
                throw new Error(`Invalid JSON in stations column for id=${id}`);
            }
        }

        out.push({
            id: Number(id),
            latitude,
            longitude,
            name,
            address,
            stations,
        });
    }

    return out;
}

// split CSV con supporto per virgolette e "" escape
function splitCsvLine(line) {
    const res = [];
    let cur = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const ch = line[i];

        if (ch === '"') {
            // "" dentro una stringa quoted => "
            if (inQuotes && line[i + 1] === '"') {
                cur += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
            continue;
        }

        if (ch === ',' && !inQuotes) {
            res.push(cur);
            cur = '';
            continue;
        }

        cur += ch;
    }

    res.push(cur);
    return res;
}
