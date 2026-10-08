const { Session } = require('express-session');
const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        logging: false
    }
);

// All models are initialized through this Sequelize instance so every route uses
// the same MySQL connection and ORM API.
const User = require('./users')(sequelize);
const Product = require('./product')(sequelize);
const Order = require('./order')(sequelize);
const Invoice = require('./invoice')(sequelize);
const CartItem = require('./cart-item')(sequelize);
const Session = require('./session')(sequelize);

// These associations replace the old Mongoose populate calls and allow Sequelize
// include queries to load related users, products, orders, and invoices.
User.hasMany(Order, {
    foreignKey: 'userId'
});

Order.belongsTo(User, {
    foreignKey: 'userId'
});

Product.hasMany(Order, { foreignKey: 'productId' });
Order.belongsTo(Product, { foreignKey: 'productId' });

User.hasMany(Invoice, { foreignKey: 'userId' });
Invoice.belongsTo(User, { foreignKey: 'userId' });

Product.hasMany(Invoice, { foreignKey: 'productId' });
Invoice.belongsTo(Product, { foreignKey: 'productId' });

User.hasMany(CartItem, { foreignKey: 'userId' });
CartItem.belongsTo(User, { foreignKey: 'userId' });

Product.hasMany(CartItem, { foreignKey: 'productId' });
CartItem.belongsTo(Product, { foreignKey: 'productId' });

Order.hasOne(Invoice, { foreignKey: 'orderId' });
Invoice.belongsTo(Order, { foreignKey: 'orderId' });

User.hasMany(Session,{foreignKey:'userId'});
Session.belongsTo(User,{foreignKey:'userId'});



module.exports = {
    sequelize,
    User,
    Product,
    Order,
    Invoice,
    CartItem,
    Session
};

/*Session is now registered on the same sequelize instance, your existing sequelize.sync() call in app.js will create the sessions table automatically on first boot.No manual SQL required. */