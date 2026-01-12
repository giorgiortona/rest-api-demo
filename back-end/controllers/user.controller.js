const db = require('../models');

exports.createDemoUser = async (req, res) => {
    try {
        const user = await db.User.create({
            username: 'demo_owner',
            passwordHash: 'not-a-real-hash',
            fullName: 'Demo Owner',
            email: 'demo@example.com',
            role: 'OWNER',
        });

        return res.status(201).json(user);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

exports.listUsers = async (req, res) => {
    try {
        const users = await db.User.findAll({
            attributes: ['userId', 'username', 'fullName', 'email', 'role'],
            order: [['userId', 'ASC']],
        });

        return res.status(200).json(users);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// --------- VEHICLES (SRS: View vehicle data) ---------

exports.createVehicleForUser = async (req, res) => {
    try {
        const userId = Number(req.params.userId);
        if (!Number.isInteger(userId)) {
            return res.status(400).json({ error: 'Invalid userId' });
        }

        const user = await db.User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const {
            brand,
            type,
            model,
            releaseYear,
            usableBatterySize,
            averageConsumption,
            currentBatteryCharge,
        } = req.body;

        const vehicle = await db.Vehicle.create({
            ownerId: userId,
            brand,
            type,
            model,
            releaseYear,
            usableBatterySize,
            averageConsumption,
            currentBatteryCharge,
        });

        return res.status(201).json({
            vehicleId: vehicle.vehicleId,
            ownerId: vehicle.ownerId,
            brand: vehicle.brand,
            type: vehicle.type,
            model: vehicle.model,
            releaseYear: vehicle.releaseYear,
            usableBatterySize: vehicle.usableBatterySize,
            averageConsumption: vehicle.averageConsumption,
            currentBatteryCharge: vehicle.currentBatteryCharge,
        });
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
};

exports.listUserVehicles = async (req, res) => {
    try {
        const userId = Number(req.params.userId);
        if (!Number.isInteger(userId)) {
            return res.status(400).json({ error: 'Invalid userId' });
        }

        const vehicles = await db.Vehicle.findAll({
            where: { ownerId: userId },
            attributes: [
                'vehicleId',
                'ownerId',
                'brand',
                'type',
                'model',
                'releaseYear',
                'usableBatterySize',
                'averageConsumption',
                'currentBatteryCharge',
            ],
            order: [['vehicleId', 'ASC']],
        });

        return res.status(200).json(vehicles);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
