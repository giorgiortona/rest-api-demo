// back-end/models/ChargingProgram.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ChargingProgram = sequelize.define(
    'ChargingProgram',
    {
        programId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'program_id',
        },

        stationId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'station_id',
        },

        programName: {
            type: DataTypes.STRING(128),
            allowNull: false,
            field: 'program_name',
        },

        pricePerKwh: {
            type: DataTypes.DECIMAL(10, 4),
            allowNull: false,
            field: 'price_per_kwh',
            validate: {
                min: 0,
            },
        },

        bonusPointsPerKwh: {
            type: DataTypes.DECIMAL(10, 4),
            allowNull: false,
            field: 'bonus_points_per_kwh',
            validate: {
                min: 0,
            },
        },
    },
    {
        tableName: 'charging_programs',
        timestamps: true,
        underscored: true,
    }
);

module.exports = ChargingProgram;
