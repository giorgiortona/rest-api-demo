// back-end/controllers/point.controller.js
const db = require('../models');
const { makeErrorLog } = require('../utils/errorLog');

const PROVIDER_NAME = 'bestPowerGR';

function formatTimeref(d) {
    return new Date(d).toISOString().slice(0, 16).replace('T', ' ');
}

exports.getPointById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            return res
                .status(400)
                .json(makeErrorLog(req, 400, 'Invalid point id', `id=${req.params.id}`));
        }

        const p = await db.ChargingPoint.findByPk(id);
        if (!p) {
            return res
                .status(404)
                .json(makeErrorLog(req, 404, 'Point not found', `pointid=${id}`));
        }

        const reservationendtime =
            p.status !== 'reserved'
                ? formatTimeref(new Date())
                : p.reservationEndTime
                    ? formatTimeref(p.reservationEndTime)
                    : '1970-01-01 00:00';

        return res.json({
            providerName: PROVIDER_NAME,
            pointid: p.pointId,
            lon: String(p.lon),
            lat: String(p.lat),
            status: p.status,
            cap: p.cap,
            reservationendtime,
            kwhprice: Number(p.kwhprice),
        });
    } catch (err) {
        return res
            .status(500)
            .json(makeErrorLog(req, 500, 'Internal server error', err.message));
    }
};
exports.reservePoint = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const minutes = Number(req.params.minutes);

        if (!Number.isInteger(id)) {
            return res
                .status(400)
                .json(makeErrorLog(req, 400, 'Invalid point id', `id=${req.params.id}`));
        }

        if (!Number.isInteger(minutes) || minutes <= 0 || minutes > 60) {
            return res
                .status(400)
                .json(makeErrorLog(req, 400, 'Invalid reservation time', `minutes=${req.params.minutes}`));
        }

        const p = await db.ChargingPoint.findByPk(id);
        if (!p) {
            return res
                .status(404)
                .json(makeErrorLog(req, 404, 'Point not found', `pointid=${id}`));
        }

        if (p.status !== 'available') {
            return res
                .status(401)
                .json(makeErrorLog(req, 401, 'Point not available', `status=${p.status}`));
        }

        const now = new Date();
        const end = new Date(now.getTime() + minutes * 60 * 1000);

        const oldState = p.status;

        p.status = 'reserved';
        p.reservationEndTime = end;
        await p.save();

        await db.PointStatusChange.create({
            pointId: p.pointId,
            timeref: new Date(),
            oldState,
            newState: p.status,
        });

        return res.status(200).json({
            providerName: PROVIDER_NAME,
            pointid: p.pointId,
            status: p.status,
            reservationendtime: formatTimeref(end),
        });
    } catch (err) {
        return res
            .status(500)
            .json(makeErrorLog(req, 500, 'Internal server error', err.message));
    }
};
exports.updatePointStatus = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { status } = req.body;

        const VALID_STATUSES = ['available', 'charging', 'reserved', 'malfunction', 'offline'];

        if (!Number.isInteger(id)) {
            return res
                .status(400)
                .json(makeErrorLog(req, 400, 'Invalid point id', `id=${req.params.id}`));
        }

        if (!VALID_STATUSES.includes(status)) {
            return res
                .status(401)
                .json(makeErrorLog(req, 401, 'Invalid status enumeration', `status=${status}`));
        }

        const p = await db.ChargingPoint.findByPk(id);
        if (!p) {
            return res
                .status(404)
                .json(makeErrorLog(req, 404, 'Point not found', `pointid=${id}`));
        }

        const oldState = p.status;

        p.status = status;

        // Se non è più reserved, azzeriamo la reservation_end_time
        if (status !== 'reserved') {
            p.reservationEndTime = null;
        }

        await p.save();

        if (oldState !== p.status) {
            await db.PointStatusChange.create({
                pointId: p.pointId,
                timeref: new Date(),
                oldState,
                newState: p.status,
            });
        }

        return res.status(200).json({
            providerName: PROVIDER_NAME,
            pointid: p.pointId,
            status: p.status,
        });
    } catch (err) {
        return res
            .status(500)
            .json(makeErrorLog(req, 500, 'Internal server error', err.message));
    }
};
