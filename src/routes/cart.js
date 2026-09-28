const express = require('express');
const router = express.Router();
const { Transaction } = require('sequelize');
const { sequelize, CartItem, Product, Order, Invoice } = require('../models/db');
const { authenticate } = require('../utilities/auth');
const {
  cartItemValidation,
  cartQuantityValidation,
  idValidation,
  validateRequest
} = require('../utilities/validations');

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const items = await CartItem.findAll({
      where: { userId: req.user.id },
      include: [{ model: Product, attributes: ['id', 'name', 'price', 'stock'] }],
      order: [['createdAt', 'ASC']]
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Unable to load cart' });
  }
});
   
router.post('/items', cartItemValidation, validateRequest, async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const [item, created] = await CartItem.findOrCreate({
      where: { userId: req.user.id, productId },
      defaults: { quantity }
    });

    if (!created) {
      item.quantity += quantity;
      await item.save();
    }
    return res.status(created ? 201 : 200).json(item);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.patch('/items/:id', idValidation, cartQuantityValidation, validateRequest, async (req, res) => {
  try {
    const item = await CartItem.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!item) {
      return res.status(404).json({ error: 'Cart item not found' });
    }
    item.quantity = req.body.quantity;
    await item.save();
    return res.json(item);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.delete('/items/:id', idValidation, validateRequest, async (req, res) => {
  const deleted = await CartItem.destroy({ where: { id: req.params.id, userId: req.user.id } });
  if (!deleted) {
    return res.status(404).json({ error: 'Cart item not found' });
  }
  return res.status(204).send();
});

router.post('/checkout', async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const items = await CartItem.findAll({
      where: { userId: req.user.id },
      transaction,
      lock: Transaction.LOCK.UPDATE
    });

    if (!items.length) {
      await transaction.rollback();
      return res.status(400).json({ error: 'Cart is empty' });
    }

    const orders = [];
    const invoices = [];
    for (const item of items) {
      const product = await Product.findByPk(item.productId, {
        transaction,
        lock: Transaction.LOCK.UPDATE
      });
      if (!product || product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product ${item.productId}`);
      }

      product.stock -= item.quantity;
      await product.save({ transaction });
      const totalPrice = Number(product.price) * item.quantity;
      const order = await Order.create({
        userId: req.user.id,
        productId: product.id,
        quantity: item.quantity,
        totalPrice
      }, { transaction });
      const invoice = await Invoice.create({
        invoiceNumber: `INV-${Date.now()}-${order.id}`,
        orderId: order.id,
        userId: req.user.id,
        productId: product.id,
        quantity: item.quantity,
        totalPrice
      }, { transaction });
      orders.push(order);
      invoices.push(invoice);
    }

    await CartItem.destroy({ where: { userId: req.user.id }, transaction });
    await transaction.commit();
    return res.status(201).json({ message: 'Cart checked out successfully', orders, invoices });
  } catch (error) {
    await transaction.rollback().catch(() => {});
    return res.status(400).json({ error: error.message });
  }
});

module.exports = router;