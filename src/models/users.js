const { DataTypes } = require('sequelize');
const { User } = require('./db');

module.exports = (sequelize) => {
    const User = sequelize.define('User', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },

        username: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true
        },

        email: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },

        password: {
            type: DataTypes.STRING(255),
            allowNull: false
        },

        regDate: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        roles:{
            type:DataTypes.INTEGER,
            allowNull: false,
        defaultValue:0  }

    }, {
        tableName: 'users',
        timestamps: false
    });

    return User;
};



