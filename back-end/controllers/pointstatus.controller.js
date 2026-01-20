const db = require('../models');
const { makeErrorLog } = require('../utils/errorLog');
const { Op } = require('sequelize');
const { sendFormattedResponse } = require('../utils/format');

function isYYYYMMDD(s) {
    return typeof s === 'string' && /^\d{8}$/.test(s);
}

function formatTS(d) {
    const date = new Date(d);
    const pad = (n) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function parseYYYYMMDD(s, endOfDay = false) {
    const y = Number(s.slice(0, 4));
    const m = Number(s.slice(4, 6));
    const d = Number(s.slice(6, 8));
    return endOfDay 
        ? new Date(y, m - 1, d, 23, 59, 59) 
        : new Date(y, m - 1, d, 0, 0, 0);
}

exports.getPointStatusChanges = async (req, res) => {
    try {
        const pointid = Number(req.params.pointid);
        const { from, to } = req.params;

        if (!Number.isInteger(pointid)) {
            return res
                .status(400)
                .json(makeErrorLog(req, 400, 'Invalid point id', `pointid=${req.params.pointid}`));
        }

        if (!isYYYYMMDD(from) || !isYYYYMMDD(to)) {
            return res
                .status(400)
                .json(makeErrorLog(req, 400, 'Invalid date format', `from=${from} to=${to}`));
        }

        const fromDate = parseYYYYMMDD(from, false);
        const toDate = parseYYYYMMDD(to, true);

        const point = await db.ChargingPoint.findByPk(pointid);
        if (!point) {
            return res
                .status(404)
                .json(makeErrorLog(req, 404, 'Point not found', `pointid=${pointid}`));
        }

        const changes = await db.PointStatusChange.findAll({
            where: {
                pointId: pointid,
                timeref: { [Op.gte]: fromDate, [Op.lt]: toDate },
            },
            order: [['timeref', 'DESC']],
        });

        if (changes.length === 0) {
            return res.status(204).send();
        }

        const result = changes.map(c => ({
            timeref: formatTS(c.timeref),
            old_state: c.oldState,
            new_state: c.newState,
        }));

        const fields = ['timeref', 'old_state', 'new_state'];
        return sendFormattedResponse(res, result, req.query.format, fields);
    } catch (err) {
        return res
            .status(500)
            .json(makeErrorLog(req, 500, 'Internal server error', err.message));
    }
};
