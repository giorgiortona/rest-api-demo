const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define(
    'User',
    {
        userId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'user_id',
        },
        username: {
            type: DataTypes.STRING(64),
            allowNull: false,
            unique: true,
            field: 'username',
        },
        passwordHash: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'password_hash',
        },
        fullName: {
            type: DataTypes.STRING(128),
            allowNull: true,
            field: 'full_name',
        },
        email: {
            type: DataTypes.STRING(128),
            allowNull: true,
            field: 'email',
            validate: { isEmail: true },
        },
        role: {
            type: DataTypes.ENUM('OWNER', 'STATION_ADMIN', 'ADMIN'),
            allowNull: false,
            field: 'role',
        },
    },
    {
        tableName: 'users',
        timestamps: true,
        underscored: true,
    }
);

module.exports = User;
