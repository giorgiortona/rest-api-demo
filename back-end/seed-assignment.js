const db = require('./models');

async function runSeed() {
    try {
        await db.sequelize.authenticate();

        // USER with id=1
        await db.User.findOrCreate({
            where: { userId: 1 },
            defaults: {
                // we set the minimum fields that our User model requires
                username: 'assignment',
                email: 'assignment@example.com',
                password: 'assignment',
                role: 'USER',
            },
        });

        // STATION id=1
        await db.Station.findOrCreate({
            where: { stationId: 1 },
            defaults: {
                name: 'Assignment Station',
                stationModeratorId: 1,
            },
        });

        // VEHICLE id=1
        await db.Vehicle.findOrCreate({
            where: { vehicleId: 1 },
            defaults: {
                ownerId: 1,
                plate: 'ASSIGN-1',
                model: 'AssignmentCar',
            },
        });

        // PROGRAM id=1
        await db.ChargingProgram.findOrCreate({
            where: { programId: 1 },
            defaults: {
                stationId: 1,
                name: 'Assignment Program',
                pricePerKwh: 0,
                bonusPointsPerKwh: 0,
            },
        });

        console.log('Seed assignment OK');
    } catch (e) {
        console.error('Seed assignment FAILED:', e);
        throw e;
    }
}

module.exports = runSeed; // Export the function to be used elsewhere (in server.js)