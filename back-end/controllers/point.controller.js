// back-end/controllers/point.controller.js
const db = require('../models');
const { makeErrorLog } = require('../utils/errorLog');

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

        const reservationendtime = (p.status === 'reserved' && p.reservationEndTime)
            ? formatTimeref(p.reservationEndTime)
            : '1970-01-01 00:00';

        return res.json({
            pointid: String(p.pointId),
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
        let requestedMinutes = Number(req.params.minutes) ? Number(req.params.minutes) : 30;

        if (requestedMinutes > 60) {
            requestedMinutes = 60;
        }

        if (!Number.isInteger(id)) {
            return res
                .status(400)
                .json(makeErrorLog(req, 400, 'Invalid point id', `id=${req.params.id}`));
        }

        if (isNaN(requestedMinutes) || requestedMinutes <= 0) {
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
                .status(200)
                .json({
                    pointid: String(p.pointId),
                    status: p.status,
                    reservationendtime: '1970-01-01 00:00',
                });
        }

        const now = new Date();
        const end = new Date(now.getTime() + requestedMinutes * 60 * 1000);

        const oldState = p.status;
        p.status = 'reserved';
        p.reservationEndTime = end;
        await p.save();

        await db.PointStatusChange.create({
            pointId: String(p.pointId),
            timeref: new Date(),
            oldState,
            newState: p.status,
        });

        return res.status(200).json({
            pointid: String(p.pointId),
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
        const { status, kwhprice } = req.body;

        const VALID_STATUSES = ['available', 'charging', 'reserved', 'malfunction', 'offline'];

        if (!Number.isInteger(id)) {
            return res
                .status(400)
                .json(makeErrorLog(req, 400, 'Invalid point id', `id=${req.params.id}`));
        }

        // at least status or kwhprice must be provided
        if (status === undefined && kwhprice === undefined) {
            return res
                .status(400)
                .json(makeErrorLog(req, 400, 'Bad request', 'Missing fields: status or kwhprice'));
        }

        const p = await db.ChargingPoint.findByPk(id);
        if (!p) {
            return res
                .status(404)
                .json(makeErrorLog(req, 404, 'Point not found', `pointid=${id}`));
        }

        const oldState = p.status;

        if (status !== undefined) {
            if (!VALID_STATUSES.includes(status)) {
                return res
                    .status(400)
                    .json(makeErrorLog(req, 400, 'Invalid status value', `status=${status}`));
            }
            p.status = status;
            if (status !== 'reserved') {
                p.reservationEndTime = null;
            }
        }

        if (kwhprice !== undefined) {
            p.kwhprice = Number(kwhprice);
        }
        
        await p.save();


        if (status !== undefined && oldState !== p.status) {
            await db.PointStatusChange.create({
                pointId: String(p.pointId),
                timeref: new Date(),
                oldState,
                newState: p.status,
            });
        }

        return res.status(200).json({
            pointid: String(p.pointId),
            status: p.status,
            kwhprice: Number(p.kwhprice),
        });
    } catch (err) {
        return res
            .status(500)
            .json(makeErrorLog(req, 500, 'Internal server error', err.message));
    }
};
