const { body, param, validationResult } = require('express-validator');

function validateRequest(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }
    return next();
}

// One validation module keeps input rules consistent across every route.
const registrationValidation = [
    body('username').trim().isLength({ min: 5, max: 50 }).withMessage('Username must be 5 to 50 characters.'),
    body('email').trim().isEmail().withMessage('A valid email is required.').normalizeEmail(),
    body('password').isString().isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
];

const loginValidation = [
    body('password').isString().notEmpty().withMessage('Password is required.'),
    body('email').optional().trim().isEmail().withMessage('Email must be valid.').normalizeEmail(),
    body('username').optional().trim().isLength({ min: 1, max: 50 })
];

const productValidation = [
    body('name').trim().isLength({ min: 1, max: 150 }).withMessage('Product name is required.'),
    body('description').trim().notEmpty().withMessage('Product description is required.'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number.'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer.')
];

const cartItemValidation = [
    body('productId').isInt({ min: 1 }).withMessage('productId must be a positive integer.'),
    body('quantity').isInt({ min: 1 }).withMessage('quantity must be a positive integer.')
];

const cartQuantityValidation = [
    body('quantity').isInt({ min: 1 }).withMessage('quantity must be a positive integer.')
];

const idValidation = [
    param('id').isInt({ min: 1 }).withMessage('id must be a positive integer.')
];

module.exports = {
    validateRequest,
    registrationValidation,
    loginValidation,
    productValidation,
    cartItemValidation,
    cartQuantityValidation,
    idValidation
};

