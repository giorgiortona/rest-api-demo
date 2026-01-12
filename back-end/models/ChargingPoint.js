// back-end/models/ChargingPoint.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ChargingPoint = sequelize.define(
    'ChargingPoint',
    {
        pointId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'point_id',
        },

        stationId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'station_id',
        },

        status: {
            type: DataTypes.ENUM('available', 'charging', 'reserved', 'malfunction', 'offline'),
            allowNull: false,
            defaultValue: 'offline',
            field: 'status',
        },

        cap: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            field: 'cap',
            validate: { min: 0 },
        },

        lon: {
            type: DataTypes.STRING(32),
            allowNull: false,
            defaultValue: '0',
            field: 'lon',
        },

        lat: {
            type: DataTypes.STRING(32),
            allowNull: false,
            defaultValue: '0',
            field: 'lat',
        },

        kwhprice: {
            type: DataTypes.DECIMAL(10, 4),
            allowNull: false,
            defaultValue: 0,
            field: 'kwhprice',
            validate: { min: 0 },
        },

        reservationEndTime: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'reservation_end_time',
        },

    },
    {
        tableName: 'charging_points',
        timestamps: true,
        underscored: true,
    }
);

module.exports = ChargingPoint;
