const express = require ('express');
const router = express.Router();
const { Product } = require('../models/db');
const { productValidation, validateRequest, idValidation } = require('../utilities/validations');

// Product registration is declared once at startup and uses Sequelize instead
// of the removed Mongoose constructor/save flow.
router.get('/register', (req, res) => {
  res.render('register_product', { title: 'Register New Product' });
});

router.post('/register', productValidation, validateRequest, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    console.log(error)
    res.status(400).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    // findAll is the Sequelize equivalent of the previous Mongoose find call.
    const products = await Product.findAll();
    res.render('products', { title: 'Products', products });//renders products view with products list data passed in
  } catch (error) {
    res.status(500).send('Unable to load products');
  }
});

router.get('/all_products', async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);//returns the whole collection raw as data arrays  directly to frontend components
  } catch (error) {
    res.status(500).json({ error: 'Unable to load products' });
  }
});

router.get('/get-specific_product/:id', idValidation, validateRequest, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ error: 'Product lookup failed' });
  }
});

module.exports = router;