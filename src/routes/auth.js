const express = require('express');
const router = express.Router();
const { User } = require('../models/db');
const bcrypt = require('bcryptjs');
const { createToken } = require('../utilities/auth');
const { registrationValidation, loginValidation, validateRequest } = require('../utilities/validations');
   
router.post('/register', registrationValidation, validateRequest, async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email and password are required' });
    }

    // Normalize email values so duplicate checks and login use the same format.
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const newUser = await User.create({
      username: username.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    res.status(201).json({
      message: 'User registered successfully',
      user: { id: newUser.id, username: newUser.username, email: newUser.email }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


router.post('/login', loginValidation, validateRequest, async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Support either login identifier while keeping both auth endpoints consistent.
    const user = await User.findOne({
      where: username
        ? { username: username.trim() }
        : { email: email.trim().toLowerCase() }
    });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Fixed the previous mismatch between loggedIn/userId and req.session.user;
    // protected order and invoice routes now receive one consistent identity.
    req.session.user = { id: user.id, username: user.username };
    const token = createToken(user);//when a user logs in successfully, the endpoint generates a JWT token using the createToken function and sends it back to the client along with the user information. This token can be used for subsequent authenticated requests.  

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
