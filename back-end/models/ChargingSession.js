// back-end/models/ChargingSession.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ChargingSession = sequelize.define(
    'ChargingSession',
    {
        sessionId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'session_id',
        },

        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'user_id',
        },

        vehicleId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'vehicle_id',
        },

        stationId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'station_id',
        },

        pointId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'point_id',
        },

        programId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'program_id',
        },

        protocol: {
            type: DataTypes.STRING(64),
            allowNull: false,
            field: 'protocol',
        },

        paymentMethod: {
            type: DataTypes.ENUM('CASH', 'CREDIT_CARD'),
            allowNull: false,
            field: 'payment_method',
        },

        pointsToUse: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            field: 'points_to_use',
            validate: { min: 0 },
        },

        bonusPointsEarned: {
            type: DataTypes.DECIMAL(10, 3),
            allowNull: false,
            defaultValue: 0,
            field: 'bonus_points_earned',
            validate: { min: 0 },
        },

        energyKwh: {
            type: DataTypes.DECIMAL(10, 3),
            allowNull: false,
            defaultValue: 0,
            field: 'energy_kwh',
            validate: { min: 0 },
        },

        totalCost: {
            type: DataTypes.DECIMAL(12, 4),
            allowNull: false,
            defaultValue: 0,
            field: 'total_cost',
            validate: { min: 0 },
        },

        startedOn: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'started_on',
        },

        finishedOn: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'finished_on',
        },
        startSoc: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            field: 'start_soc',
            validate: { min: 0, max: 100 },
        },
        endSoc: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            field: 'end_soc',
            validate: { min: 0, max: 100 },
        },
        kwhPrice: {
            type: DataTypes.DECIMAL(10, 4),
            allowNull: false,
            defaultValue: 0,
            field: 'kwh_price',
            validate: { min: 0 },
        },

    },
    {
        tableName: 'charging_sessions',
        timestamps: true,
        underscored: true,
    }

);

module.exports = ChargingSession;
