const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Connect to MongoDB
connectDB();

// Middleware - Configures express.json() for JSON parsing and CORS for cross-origin requests
app.use(express.json());

// Enhanced CORS configuration
const allowedOrigins = [
  ...(process.env.NODE_ENV !== 'production'
    ? [
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:5176',
        'http://localhost:5177',
        'http://localhost:5179'
      ]
    : []),
  ...(process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim()).filter(Boolean)
    : [])
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, or same-origin requests)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
}));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/email-verification', require('./routes/emailVerificationRoutes'));
app.use('/api/vaccines', require('./routes/vaccineRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/doctor-consultations', require('./routes/doctorConsultationRoutes'));
app.use('/api/medicines', require('./routes/medicineRoutes'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    dbConnected: connectDB.isConnected(),
    timestamp: new Date().toISOString()
  });
});

// Serve static files in production (only when frontend is bundled with backend)
// Skip this in Render deployment where frontend is a separate service
const IS_RENDER_DEPLOYMENT = process.env.RENDER;

if (process.env.NODE_ENV === 'production' && !IS_RENDER_DEPLOYMENT) {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client/dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});