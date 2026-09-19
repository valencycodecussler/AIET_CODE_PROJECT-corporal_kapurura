const express = require('express');
const router = express.Router();
const { Invoice, Product } = require('../models/db');
const { authenticate } = require('../utilities/auth');

const isAuthenticated = authenticate;

router.get('/', isAuthenticated, async (req, res) => {
  try {
    // Use the Sequelize foreign key and association instead of Mongoose populate.
    const invoices = await Invoice.findAll({
      where: { userId: req.user.id },
      include: [{ model: Product, attributes: ['name', 'price', 'description'] }],
      order: [['createdAt', 'DESC']]
    });

    res.render('invoices', { title: 'My Invoices', invoices });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load invoices', details: error.message });
  }
});

module.exports = router;