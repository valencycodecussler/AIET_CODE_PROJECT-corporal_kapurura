const { Sequelize } = require('sequelize');

require('dotenv').config();
const  {DB_NAME,DB_USER,DB_PASSWORD,DB_HOST} = process.env; 

//const connectionString =  `mysql://root:XFQxULWTVWlNDErnJzZPdnTnmEvnhHEb@mysql.railway.internal:${{RAILWAY_TCP_PROXY_PORT}}/${{MYSQLDATABASE}}`;
//const conn = 'mysql://%3A%20sql7842676%20:%20uDWyTFGExp%20@Host: sql7.freesqldatabase.com:3306/ sql7842676 '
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
let get_user =async ()=>{
const query = await sequelize.query("SELECT * FROM users")
console.log(query)
let [rows] = query
console.log(rows)
}
// All models are initialized through this Sequelize instance so every route uses
// the same MySQL connection and ORM API.
const User = require('./users')(sequelize);
const Product = require('./product')(sequelize);
const Order = require('./order')(sequelize);
const Invoice = require('./invoice')(sequelize);
const CartItem = require('./cart-item')(sequelize);
const session = require('./session')(sequelize);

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

User.hasMany(session,    { foreignKey: 'userId' });
session.belongsTo(User,  { foreignKey: 'userId' });


module.exports = {
    sequelize,
    User,
    Product,
    Order,
    Invoice,
    CartItem,
    session,
    Session: session,
    get_user
};


/*
Host: sql7.freesqldatabase.com
Database name: sql7842676
Database user: sql7842676
Database password: uDWyTFGExp
Port number: 3306*/

/*Session is now registered on the same sequelize instance,my existing sequelize.sync() call in app.js will create the sessions table automatically on first boot.No manual SQL required. */