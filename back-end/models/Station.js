// back-end/models/Station.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Station = sequelize.define(
    'Station',
    {
        stationId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'station_id',
        },

        location: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'location',
        },

        companyName: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'company_name',
        },

        // SRS lo indica come "int", ma un telefono spesso ha +, zeri iniziali, spazi.
        // Lo salviamo come stringa e lo validiamo come "solo cifre (e opzionale + all'inizio)".
        phoneNumber: {
            type: DataTypes.STRING(32),
            allowNull: false,
            field: 'phone_number',
            validate: {
                is: /^[+]?[0-9]{6,20}$/,
            },
        },

        stationModeratorId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'station_moderator_id',
        },

        providerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'provider_id',
            references: {
                model: 'providers',
                key: 'provider_id',
            },
        },

    },
    {
        tableName: 'stations',
        timestamps: true,
        underscored: true,
    }
);

module.exports = Station;
