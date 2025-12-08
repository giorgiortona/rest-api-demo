// controllers/admin.controller.js

exports.healthcheck = (req, res) => {
    try {
        // per ora valori mock; in futuro leggeremo davvero dal DB
        const responseBody = {
            status: "OK",
            dbconnection: "mysql://user:password@localhost:3306/softeng2025",
            n_charge_points: 0,
            n_charge_points_online: 0,
            n_charge_points_offline: 0
        };

        return res.status(200).json(responseBody);
    } catch (err) {
        const errorLog = {
            call: req.originalUrl,
            timeref: new Date().toISOString().slice(0, 16).replace('T', ' '),
            originator: req.ip,
            return_code: 500,
            error: "Internal server error",
            debuginfo: err.message
        };

        return res.status(500).json(errorLog);
    }
};
