// back-end/controllers/points.controller.js
const db = require('../models');
const { makeErrorLog } = require('../utils/errorLog');
const { sendFormattedResponse } = require('../utils/format');

const VALID_STATUSES = ['available', 'charging', 'reserved', 'malfunction', 'offline'];
const PROVIDER_NAME = 'bestPowerGR';

exports.listPoints = async (req, res) => {
    try {
        const { status, format } = req.query;

        if (status && !VALID_STATUSES.includes(status)) {
            return res
                .status(401)
                .json(makeErrorLog(req, 401, 'Invalid status enumeration', `status=${status}`));
        }

        const points = await db.ChargingPoint.findAll({
            where: status ? { status } : {},
            order: [['pointId', 'ASC']],
        });

        const result = points.map(p => {
            const data = p.toJSON();
            return {
                providerName: PROVIDER_NAME,
                pointid: data.pointId,
                lon: String(data.lon),
                lat: String(data.lat),
                status: data.status,
                cap: data.cap,
            };
        });

        const fields = ['providerName', 'pointid', 'lon', 'lat', 'status', 'cap'];
        return sendFormattedResponse(res, result, format, fields);

    } catch (err) {
        return res
            .status(500)
            .json(makeErrorLog(req, 500, 'Internal server error', err.message));
    }
};
