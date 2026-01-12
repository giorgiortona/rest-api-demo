// back-end/models/EnergyProvider.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EnergyProvider = sequelize.define(
    'EnergyProvider',
    {
        providerId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'provider_id',
        },
        providerName: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'provider_name',
        },
    },
    {
        tableName: 'energy_providers',
        timestamps: true,
        underscored: true,
    }
);

module.exports = EnergyProvider;