const db = require('./models');

async function main() {
    try {
        await db.sequelize.authenticate();

        // USER id=1
        await db.User.findOrCreate({
            where: { userId: 1 },
            defaults: {
                // metti campi minimi che il tuo model User richiede (modifica se necessario)
                username: 'assignment',
                email: 'assignment@example.com',
                password: 'assignment',
                role: 'USER',
            },
        });

        // STATION id=1 (se serve per program e vehicle)
        await db.Station.findOrCreate({
            where: { stationId: 1 },
            defaults: {
                name: 'Assignment Station',
                stationModeratorId: 1,
                // aggiungi qui eventuali campi NOT NULL del tuo Station
            },
        });

        // VEHICLE id=1
        await db.Vehicle.findOrCreate({
            where: { vehicleId: 1 },
            defaults: {
                ownerId: 1,
                // aggiungi eventuali campi NOT NULL del tuo Vehicle
                plate: 'ASSIGN-1',
                model: 'AssignmentCar',
            },
        });

        // PROGRAM id=1
        await db.ChargingProgram.findOrCreate({
            where: { programId: 1 },
            defaults: {
                stationId: 1,
                // aggiungi eventuali campi NOT NULL del tuo ChargingProgram
                name: 'Assignment Program',
                pricePerKwh: 0,
                bonusPointsPerKwh: 0,
            },
        });

        console.log('Seed assignment OK');
        process.exit(0);
    } catch (e) {
        console.error('Seed assignment FAILED:', e);
        process.exit(1);
    }
}

main();
