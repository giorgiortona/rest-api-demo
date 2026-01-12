// back-end/models/Vehicle.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Vehicle = sequelize.define(
    'Vehicle',
    {
        vehicleId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'vehicle_id',
        },

        ownerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'owner_id',
        },

        brand: {
            type: DataTypes.STRING(64),
            allowNull: false,
            field: 'brand',
        },

        type: {
            type: DataTypes.STRING(64),
            allowNull: false,
            field: 'type',
        },

        model: {
            type: DataTypes.STRING(64),
            allowNull: false,
            field: 'model',
        },

        releaseYear: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'release_year',
            validate: {
                min: 1886, // prima auto moderna, giusto per evitare valori assurdi
                max: 2100,
            },
        },

        usableBatterySize: {
            // kWh
            type: DataTypes.DECIMAL(10, 3),
            allowNull: false,
            field: 'usable_battery_size',
            validate: { min: 0 },
        },

        averageConsumption: {
            // kWh / 100km (unità tipica)
            type: DataTypes.DECIMAL(10, 3),
            allowNull: false,
            field: 'average_consumption',
            validate: { min: 0 },
        },

        currentBatteryCharge: {
            // kWh (coerente con “current battery charge” nel SRS)
            type: DataTypes.DECIMAL(10, 3),
            allowNull: false,
            field: 'current_battery_charge',
            validate: { min: 0 },
        },
    },
    {
        tableName: 'vehicles',
        timestamps: true,
        underscored: true,
    }
);

module.exports = Vehicle;
