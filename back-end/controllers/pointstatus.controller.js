const db = require('../models');
const { makeErrorLog } = require('../utils/errorLog');
const { Op } = require('sequelize');
const { sendFormattedResponse } = require('../utils/format');

function isYYYYMMDD(s) {
    return typeof s === 'string' && /^\d{8}$/.test(s);
}

function parseYYYYMMDDStart(s) {
    // YYYYMMDD -> Date at 00:00
    const y = Number(s.slice(0, 4));
    const m = Number(s.slice(4, 6));
    const d = Number(s.slice(6, 8));
    return new Date(y, m - 1, d, 0, 0, 0);
}

function parseYYYYMMDDNextDay(s) {
    // exclusive end boundary (next day 00:00)
    const start = parseYYYYMMDDStart(s);
    return new Date(start.getTime() + 24 * 60 * 60 * 1000);
}

function formatTimeref(d) {
    return new Date(d).toISOString().slice(0, 16).replace('T', ' ');
}

function toCsv(rows) {
    const header = 'timeref,old_state,new_state';
    const lines = rows.map(r => [r.timeref, r.old_state, r.new_state].join(','));
    return [header, ...lines].join('\n');
}

exports.getPointStatusChanges = async (req, res) => {
    try {
        const pointid = Number(req.params.pointid);
        const { from, to } = req.params;
        const { format } = req.query;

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

        const fromDate = parseYYYYMMDDStart(from);
        const toDateExclusive = parseYYYYMMDDNextDay(to);

        if (fromDate >= toDateExclusive) {
            return res
                .status(400)
                .json(makeErrorLog(req, 400, 'Invalid date range', `from=${from} to=${to}`));
        }

        // 404 se point non esiste
        const point = await db.ChargingPoint.findByPk(pointid);
        if (!point) {
            return res
                .status(404)
                .json(makeErrorLog(req, 404, 'Point not found', `pointid=${pointid}`));
        }

        const changes = await db.PointStatusChange.findAll({
            where: {
                pointId: pointid,
                timeref: { [Op.gte]: fromDate, [Op.lt]: toDateExclusive },
            },
            order: [['timeref', 'DESC']],
        });

        if (changes.length === 0) {
            return res.status(204).send();
        }

        const result = changes.map(c => ({
            timeref: formatTimeref(c.timeref),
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
