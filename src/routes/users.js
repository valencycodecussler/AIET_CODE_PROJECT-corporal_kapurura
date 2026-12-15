const express = require('express');
const router = express.Router();
const  {Op}  = require('sequelize');
const { User: UserModel, Session } = require('../models/db');
const bcrypt = require('bcryptjs');
const { createToken } = require('../utilities/auth');
const { registrationValidation, loginValidation, validateRequest } = require('../utilities/validations');

router.get('/all_users', async (req, res) => {
  try {
    // Exclude passwords at query time instead of using the Mongoose-only .select().
    const users = await UserModel.findAll({ attributes: { exclude: ['password'] } });
    res.render('users', { users });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load users' });
  }
});
// Serve the registration page; the POST handler stores accounts through Sequelize.
router.get('/register', (req, res) => {
  res.render('register', { title: 'Register' });
});

///TODO: Add a check for the validation of the isemail to prevent 500 better to return 400 Bad request
router.post('/register', registrationValidation, async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        error: 'Please provide a username, email, and password'
      });
    }

  
    const existingUser = await UserModel.findOne({
      where: {email:email}
    });

    if (existingUser) {
      return res.status(409).json({ //conflict status code
        error: 'User with this email or username already exists'
      });
    }

    // Hash before storing so the database never receives a plain-text password.
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    // UserModel.create replaces the previous Mongoose new User().save() flow.
    const savedUser = await UserModel.create({
      username: username,
      email: email,
      password: hashedPassword
    });
    const userResponse = savedUser.toJSON();
    delete userResponse.password;

    // 201 created success code
    res.status(201).json({
      message: 'User registered successfully',
      user: userResponse
    });
  } catch (error) {
    console.log('Registration error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: error.message
    });
  }
});

router.get('/login', (req, res) => {
  res.render('login', { title: 'Login' }); //renders the login template
});

router.post('/login', loginValidation, async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // ensures password + one login handle is present
    if (!password || (!username && !email)) {
      return res.status(400).json({
        error: 'Please provide username or email and password'
      });
    }

    const trimmedUsername = username ? String(username).trim() : null;
    const normalizedEmail = email ? String(email).trim().toLowerCase() : null;
    const user = await UserModel.findOne({
      where: username
        ? { username: trimmedUsername }
        : { email: normalizedEmail }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });//401 unauthorized
    }

    const passwordMatch = await bcrypt.compare(password, user.password);//compares plain text password to the db hash
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    // Store only the fields needed by protected routes in the session.
    req.session.user = { id: user.id, username: user.username };
    res.json({ message: `Welcome, ${user.username}!`, user: user.username, token: createToken(user) });
  } catch (error) {
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
});

router.post('/logout', (req, res) => {
  if (!req.session.user) {
    return res.status(400).json({ error: 'No active session' });
  }

  // Destroy the server-side session rather than only deleting client data.
  req.session.destroy(err => {
    if (err) {
      console.error(`[Error] Failed to logout ${err}`)
      return res.status(500).send('Error logging out');
    }
    // Remove the session cookie after the server session has been destroyed.
    res.clearCookie('sid');
    res.status(200).json({ message: 'User logged out successfully.' });
  });
});

router.get('/mydata', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const user = await UserModel.findByPk(req.session.user.id, {
      attributes: { exclude: ['password'] }
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Unable to load user data' });
  }
});

//tells Express to respond when someone visits the URL using a GET request.
router.get('/dashboard', async (req, res) => { //is the URL path
  if (!req.session.user) { // req represents the incoming request from the visitor's browser.
    return res.redirect('/users/login'); //res represents the incoming request from the visitor's browser. aync allows the function to wait for certain operations to wait for certain operations that take time, such as retrieving data from a database.
  }

  try {
    const today_session =  new Date()
    //today_session
    

    const sessions = await Session.findAll({ 

      where: {
        userId: req.session.user.id,
        expires: {[Op.gt]: new Date(),
                   } //gets the current data and time, Op.gt means greater than, meaning the query asks whether the session's expiration time is later thean the current timew.
      },
      attributes: ['sid', 'expires'], //two fields only needed to be returned by this particular query
      order: [['expires', 'ASC']] //tells the db how to arrange the matching records.ASC means ascending order.The sessions are therefore arranged by expiration time, from the earliest expiration to the latest.
    });
//Once the database query succeeds, this part displays the dashboard page.
    res.render('dashboard', { // renders the dashboard template and supply it with data
      title: 'Dashboard',
      username: req.session.user.username, //gets the username stored in the current user's session from the stored session JSON/ current session object, not from database query
      sessions, //passes the results of session.findAll()into the dashboard template
      currentSessionId: req.sessionID //the sid for matching this request's cookie
    });
  } catch (error) {
    console.error('Dashboard session lookup failed:', error);
    res.status(500).json({ error: 'Unable to load dashboard sessions' });
  }
});

router.post('/get_user', async (req, res) => {
  try {
    const { id, username } = req.body;
    let query = null;

    if (id) {
      query = { id };
    } else if (username) {
      query = { username: String(username).trim() };
    }

    if (!query) {
      return res.status(400).json({ error: 'Please provide id or username' });
    }

    const user = await UserModel.findOne({
      where: query,
      attributes: { exclude: ['password'] }
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'User lookup failed' });
  }
});

router.get('/get_user_2/:id', async (req, res) => {
  try {
    const user = await UserModel.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'User lookup failed' });
  }
});

module.exports = router;

