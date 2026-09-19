const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('CartItem', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1 }
  }
}, {
  tableName: 'cart_items',
  timestamps: true,
  indexes: [{ unique: true, fields: ['userId', 'productId'] }]
});