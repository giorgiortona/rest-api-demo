// back-end/models/PointStatusChange.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PointStatusChange = sequelize.define(
    'PointStatusChange',
    {
        changeId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'change_id',
        },

        pointId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'point_id',
        },

        timeref: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'timeref',
        },

        oldState: {
            type: DataTypes.ENUM('available', 'charging', 'reserved', 'malfunction', 'offline'),
            allowNull: false,
            field: 'old_state',
        },

        newState: {
            type: DataTypes.ENUM('available', 'charging', 'reserved', 'malfunction', 'offline'),
            allowNull: false,
            field: 'new_state',
        },
    },
    {
        tableName: 'point_status_changes',
        timestamps: false,
        underscored: true,
    }
);

module.exports = PointStatusChange;
