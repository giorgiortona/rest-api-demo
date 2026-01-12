const sequelize = require('../config/database');

// Import modelli
const User = require('./User');
const Station = require('./Station');
const ChargingPoint = require('./ChargingPoint');
const ChargingProgram = require('./ChargingProgram');
const Vehicle = require('./Vehicle');
const ChargingSession = require('./ChargingSession');
const PointStatusChange = require('./PointStatusChange');
const EnergyProvider = require('./EnergyProvider');


const db = {
    sequelize,
    User,
    Station,
    ChargingPoint,
    ChargingProgram,
    Vehicle,
    ChargingSession,
    PointStatusChange,
    EnergyProvider,
};

//user assosiations
db.User.hasMany(db.Station, {
    foreignKey: 'stationModeratorId',
    sourceKey: 'userId',
    as: 'managedStations',
});

db.Station.belongsTo(db.User, {
    foreignKey: 'stationModeratorId',
    targetKey: 'userId',
    as: 'moderator',
});

// Associazioni Station -> ChargingPoint
db.Station.hasMany(db.ChargingPoint, {
    foreignKey: 'stationId',
    sourceKey: 'stationId',
    as: 'chargingPoints',
});

db.ChargingPoint.belongsTo(db.Station, {
    foreignKey: 'stationId',
    targetKey: 'stationId',
    as: 'station',
});

// Associazioni Station
db.Station.hasMany(db.ChargingProgram, {
    foreignKey: 'stationId',
    sourceKey: 'stationId',
    as: 'chargingPrograms',
});

db.ChargingProgram.belongsTo(db.Station, {
    foreignKey: 'stationId',
    targetKey: 'stationId',
    as: 'station',
});

db.User.hasMany(db.Vehicle, {
    foreignKey: 'ownerId',
    sourceKey: 'userId',
    as: 'vehicles',
});

db.Vehicle.belongsTo(db.User, {
    foreignKey: 'ownerId',
    targetKey: 'userId',
    as: 'owner',
});

// ChargingSession associations
db.User.hasMany(db.ChargingSession, {
    foreignKey: 'userId',
    sourceKey: 'userId',
    as: 'chargingSessions',
});
db.ChargingSession.belongsTo(db.User, {
    foreignKey: 'userId',
    targetKey: 'userId',
    as: 'user',
});

db.Vehicle.hasMany(db.ChargingSession, {
    foreignKey: 'vehicleId',
    sourceKey: 'vehicleId',
    as: 'chargingSessions',
});
db.ChargingSession.belongsTo(db.Vehicle, {
    foreignKey: 'vehicleId',
    targetKey: 'vehicleId',
    as: 'vehicle',
});

db.Station.hasMany(db.ChargingSession, {
    foreignKey: 'stationId',
    sourceKey: 'stationId',
    as: 'chargingSessions',
});
db.ChargingSession.belongsTo(db.Station, {
    foreignKey: 'stationId',
    targetKey: 'stationId',
    as: 'station',
});

db.ChargingPoint.hasMany(db.ChargingSession, {
    foreignKey: 'pointId',
    sourceKey: 'pointId',
    as: 'chargingSessions',
});
db.ChargingSession.belongsTo(db.ChargingPoint, {
    foreignKey: 'pointId',
    targetKey: 'pointId',
    as: 'chargingPoint',
});
softeng2025-erasmus/Documentation
db.ChargingProgram.hasMany(db.ChargingSession, {
    foreignKey: 'programId',
    sourceKey: 'programId',
    as: 'chargingSessions',
});
db.ChargingSession.belongsTo(db.ChargingProgram, {
    foreignKey: 'programId',
    targetKey: 'programId',
    as: 'chargingProgram',
});

//pointstatus assosiations
db.ChargingPoint.hasMany(db.PointStatusChange, {
    foreignKey: 'pointId',
    sourceKey: 'pointId',
    as: 'statusChanges',
});
db.PointStatusChange.belongsTo(db.ChargingPoint, {
    foreignKey: 'pointId',
    targetKey: 'pointId',
    as: 'point',
});

db.EnergyProvider.hasMany(db.Station, {
    foreignKey: 'providerId',
    sourceKey: 'providerId',
    as: 'stations',
});

db.Station.belongsTo(db.EnergyProvider, {
    foreignKey: 'providerId',
    targetKey: 'providerId',
    as: 'energyProvider',
});

module.exports = db;