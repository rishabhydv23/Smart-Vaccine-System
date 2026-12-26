const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { normalizeEmail, createEmailQuery, sanitizeEmailForLogging } = require('../utils/emailUtils');
const connectDB = require('../config/db'); // Import the updated DB connection with status check

const router = express.Router();

const generateToken = (id, role) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Custom middleware to check database connection status
const checkDbConnection = (req, res, next) => {
  if (!connectDB.isConnected()) {
    return res.status(503).json({ 
      message: 'Service temporarily unavailable. Database connection error.',
      suggestion: 'Please try again later or contact system administrator.'
    });
  }
  next();
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, governmentId } = req.body;
    
    // Normalize and validate email
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) {
      return res.status(400).json({ 
        message: 'Invalid email format',
        suggestion: 'Please provide a valid email address'
      });
    }
    
    console.log('📥 Registration attempt for email:', sanitizeEmailForLogging(normalizedEmail));

    // Validate required fields
    if (!name || !email || !password || !governmentId) {
      return res.status(400).json({ 
        message: 'All fields are required',
        required: ['name', 'email', 'password', 'governmentId']
      });
    }

    // Check if DB is connected before attempting to query
    if (!connectDB.isConnected()) {
      return res.status(503).json({ 
        message: 'Service temporarily unavailable. Database connection error.',
        suggestion: 'Please try again later when the database is available'
      });
    }

    // Check if user with email already exists (case-insensitive)
    try {
      const emailQuery = createEmailQuery(normalizedEmail);
      const emailExists = await User.findOne(emailQuery);
      
      if (emailExists) {
        console.log(`⚠️  Duplicate email attempt: ${sanitizeEmailForLogging(normalizedEmail)} (existing: ${sanitizeEmailForLogging(emailExists.email)})`);
        return res.status(400).json({ 
          message: 'User with this email already exists',
          suggestion: 'Try logging in or use a different email address'
        });
      }
    } catch (queryError) {
      console.error('❌ Email query error:', queryError);
      return res.status(400).json({ 
        message: 'Invalid email format provided',
        suggestion: 'Please check your email address'
      });
    }
    
    // Check if user with government ID already exists
    const govIdExists = await User.findOne({ governmentId });
    if (govIdExists) {
      return res.status(400).json({ message: 'User with this government ID already exists' });
    }

    // Create user directly (always assign 'user' role on public registration)
    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      governmentId,
      role: 'user',
      isEmailVerified: true
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      message: 'Account created successfully!',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    });
  } catch (err) {
    console.error('❌ Registration error:', err);
    if (err.code === 11000) {
      // Duplicate key error
      return res.status(400).json({ message: 'User with this email or government ID already exists' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: 'Validation error', details: err.message });
    }
    res.status(500).json({ 
      message: 'Server error during registration initiation',
      suggestion: 'Please try again later'
    });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Normalize email for consistent lookup
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) {
      return res.status(400).json({ 
        message: 'Invalid email format',
        required: ['email', 'password']
      });
    }
    
    console.log('📥 Login attempt for email:', sanitizeEmailForLogging(normalizedEmail));

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Email and password are required',
        required: ['email', 'password']
      });
    }

    // Check if DB is connected before attempting to query
    if (!connectDB.isConnected()) {
      // For demo purposes, allow login with specific demo credentials when DB is down
      if (normalizedEmail === 'demo@vaccine.com' && password === 'demopass') {
        const mockUser = require('../mockData/users').findUserByEmail('demo@vaccine.com');
        if (mockUser) {
          const token = generateToken(mockUser._id, mockUser.role);
          console.log('✅ Demo login successful for:', mockUser.email);
          
          return res.json({
            user: {
              _id: mockUser._id,
              name: mockUser.name,
              email: mockUser.email,
              role: mockUser.role
            },
            isEmailVerified: mockUser.isEmailVerified,
            token: token
          });
        }
      } else if (normalizedEmail === 'admin@vaccine.com' && password === 'adminpass') {
        const mockUser = require('../mockData/users').findUserByEmail('admin@vaccine.com');
        if (mockUser) {
          const token = generateToken(mockUser._id, mockUser.role);
          console.log('✅ Demo admin login successful for:', mockUser.email);
          
          return res.json({
            user: {
              _id: mockUser._id,
              name: mockUser.name,
              email: mockUser.email,
              role: mockUser.role
            },
            isEmailVerified: mockUser.isEmailVerified,
            token: token
          });
        }
      } else {
        // If not using demo credentials, return appropriate error
        return res.status(503).json({ 
          message: 'Service temporarily unavailable. Database connection error.',
          suggestion: 'Please try again later or use demo credentials: demo@vaccine.com / demopass'
        });
      }
    }

    // Find user with case-insensitive email lookup (only when DB is connected)
    const user = await User.findOne(createEmailQuery(normalizedEmail));
    
    if (!user) {
      console.log('❌ User not found:', sanitizeEmailForLogging(normalizedEmail));
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    console.log('✅ User found:', user.email, '- Role:', user.role);
    
    const isMatch = await user.matchPassword(password);
    console.log('🔑 Password match result:', isMatch);
    
    if (!isMatch) {
      console.log('❌ Password does not match for user:', email);
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    const token = generateToken(user._id, user.role);
    console.log('🎉 Token generated for user:', user.email);

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      isEmailVerified: user.isEmailVerified,
      token: token
    });
  } catch (err) {
    console.error('❌ Login error:', err);
    res.status(500).json({ 
      message: 'Server error during login',
      suggestion: 'Please try again later'
    });
  }
});

module.exports = router;