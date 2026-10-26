const express = require('express');
const path = require('path');
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
require('dotenv').config();
const authRouter = require('./routes/auth');
const logger = require('morgan');
const app = express();
const port = process.env.PORT || 3000;
const { sequelize, User, Product, Order, Invoice,CartItem } = require('./models/db');


const sessionStore = new SequelizeStore({
  db:sequelize,
  table:'Session',
  extendDefaultFields: (defaults, data) => ({
    ...defaults,
    userId: data.user ? data.user.id : null
  }),
  checkExpirationInterval : 15 * 60 * 1000,
  expiration: 24 * 60 * 60 * 1000
});



app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));//for form data if neeeded

app.use(express.static(path.join(__dirname, 'views', 'public')));


// Fixed session configuration so local HTTP keeps the cookie while production
  // HTTPS can still use a secure cookie.
app.use(session({
    secret: process.env.SESSION_SECRET || 'development-only-session-secret',
    store:sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.SESSION_SECRET === 'production',
      maxAge: 24 * 60 * 60 * 1000
    }
}));

/*
store: sessionStore - swaps Memorystore for MySQL.
model: Session - tells the library to use my model instead of its internal default (otherwise it would create a Sessions table with a different schema and my session.js file would go unused).
The store's expiratiopn should match cookie.maxAge.If they diverge, a cokkie can outlive the row and the user gets silently logged out
*/ 

// Fixed startup ordering so requests cannot query Sequelize before the database
// tables have been synchronized successfully.
const databaseReady = sequelize.sync()
  .then(() => console.log('Database synced'));

app.use(async (req, res, next) => {
  try {
    await databaseReady;
    next();
  } catch (error) {
    next(error);
  }
});

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

const indexRoutes = require('./routes/index');
const userRoutes = require('./routes/users');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const invoiceRoutes = require('./routes/invoices');
const cartRoutes = require('./routes/cart');

// Mount each feature router at its public URL prefix.
app.use('/', indexRoutes);
app.use('/users', userRoutes);
app.use('/auth', authRouter);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use('/invoices', invoiceRoutes);
app.use('/cart', cartRoutes);
app.use((err, req, res, next) => {//global error handler middleware
  console.error(err.stack);//logs full error stack trace to the console
  res.status(500).json({ error: 'Internal Server Error' });
});//sends status code 500 internal server error


if (require.main === module) {
  // Start listening only after the database is ready. This also lets Vercel import
  // the Express app without opening a second local server.
  databaseReady
    .then(() => app.listen(port, () => {
      console.log(`App is running at http://127.0.0.1:${port}/`);
    }))
    .catch(error => {
      console.error('Database startup failed:', error);
      process.exitCode = 1;
    });
}


module.exports = app;
