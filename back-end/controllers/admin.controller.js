// controllers/admin.controller.js

const db = require("../models");

exports.healthcheck = async (req, res) => {
    try {
        await db.sequelize.authenticate();

        const totalPoints = await db.ChargingPoint.count();
        const onlinePoints = await db.ChargingPoint.count({ where: { status: ['available', 'charging', 'reserved'] } });
        const offlinePoints = await db.ChargingPoint.count({ where: { status: ['offline', 'malfunction'] } });
        
        const responseBody = {
            status: "OK",
            dbconnection: "mysql://root:password@localhost:3306/softeng2025",
            n_charge_points: totalPoints,
            n_charge_points_online: onlinePoints,
            n_charge_points_offline: offlinePoints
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

        return res.status(500).json(errorLog);
    }
};