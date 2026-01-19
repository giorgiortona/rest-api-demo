// back-end/controllers/points.controller.js
const db = require('../models');
const { makeErrorLog } = require('../utils/errorLog');

const VALID_STATUSES = ['available', 'charging', 'reserved', 'malfunction', 'offline'];
const PROVIDER_NAME = 'bestPowerGR';

function toCsv(rows) {
    const header = 'providerName,pointid,lon,lat,status,cap';
    const lines = rows.map(r =>
        [r.providerName, r.pointid, r.lon, r.lat, r.status, r.cap].join(',')
    );
    return [header, ...lines].join('\n');
}

exports.listPoints = async (req, res) => {
    try {
        const { status, format } = req.query;

        if (status && !VALID_STATUSES.includes(status)) {
            return res
                .status(401)
                .json(makeErrorLog(req, 401, 'Invalid status enumeration', `status=${status}`));
        }

        const where = status ? { status } : {};
        const points = await db.ChargingPoint.findAll({
            where,
            attributes: ['pointId', 'lon', 'lat', 'status', 'cap'],
            order: [['pointId', 'ASC']],
        });

        const result = points.map(p => ({
            providerName: PROVIDER_NAME,
            pointid: p.pointId,
            lon: String(p.lon),
            lat: String(p.lat),
            status: p.status,
            cap: p.cap,
        }));

        if (format === 'csv') {
            res.type('text/csv');
            return res.send(toCsv(result));
        }

        return res.json(result);
    } catch (err) {
        return res
            .status(500)
            .json(makeErrorLog(req, 500, 'Internal server error', err.message));
    }
};
