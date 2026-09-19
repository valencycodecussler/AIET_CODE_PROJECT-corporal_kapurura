const express = require('express');
const router = express.Router();
const { sequelize, Order, Product, User, Invoice } = require('../models/db');
const { authenticate } = require('../utilities/auth');
const { cartItemValidation, validateRequest } = require('../utilities/validations');

// Both cookie sessions and JWTs are normalized to req.user by this middleware.
const isAuthenticated = authenticate;
// Create the stock update, order, and invoice as one database operation.
router.post('/place', isAuthenticated, cartItemValidation, validateRequest, async (req, res) => {
  let transaction;
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity || quantity < 1) {
      return res.status(400).json({ error: 'Please provide a valid productId and quantity' });
    }

    transaction = await sequelize.transaction();
    const product = await Product.findByPk(productId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!product) {
      await transaction.rollback();
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.stock < quantity) {//validates if available product inventory can cover request requirements
      await transaction.rollback();
      return res.status(400).json({ error: 'Not enough stock available' });
    }

    const user = await User.findByPk(req.user.id, { transaction });
    if (!user) {
      await transaction.rollback();
      return res.status(401).json({ error: 'Invalid user session' });
    }

    product.stock -= quantity;//deducts purchased volumes from master db inventory count
    await product.save({ transaction });

    const order = await Order.create({
      userId: user.id,
      productId: product.id,
      quantity,
      totalPrice: product.price * quantity//multiplies unit price by requested volume quantities
    }, { transaction });

    const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const savedInvoice = await Invoice.create({
      invoiceNumber,
      orderId: order.id,
      userId: user.id,
      productId: product.id,
      quantity,
      totalPrice: order.totalPrice
    }, { transaction });
    await transaction.commit();

    res.status(201).json({
      message: 'Order placed and invoice generated successfully',
      order,
      invoice: savedInvoice
    });
  } catch (error) {
    if (transaction) {
      await transaction.rollback().catch(() => {});
    }
    res.status(500).json({ error: 'Order placement failed', details: error.message });
  }
});

router.get('/my-invoices', isAuthenticated, async (req, res) => {
  try {
    const invoices = await Invoice.findAll({
      where: { userId: req.user.id },
      include: [{ model: Product, attributes: ['name', 'price'] }],
      order: [['createdAt', 'DESC']]
    });

    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: 'Unable to load invoices' });
  }
});

router.get('/mine', isAuthenticated, async (req, res) => {
  try {
    // Load the current user's orders and related product through Sequelize associations.
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [{ model: Product, attributes: ['name', 'price', 'description'] }]
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Unable to load orders' });
  }
});

module.exports = router;