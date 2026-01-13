const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Provider = sequelize.define('Provider', {
    providerId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'provider_id',
    },
    providerName: {
        type: DataTypes.STRING(64),
        allowNull: false,
        unique: true,
        field: 'provider_name',
    },
}, {
    tableName: 'providers',
    timestamps: true,
    underscored: true,
});

module.exports = Provider;
