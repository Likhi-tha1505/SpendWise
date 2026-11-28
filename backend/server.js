const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { seedDemoData } = require('./utils/seedDemoData');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(
  cors({
    origin: '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    product: 'SpendWise',
    tagline: 'Take control of your money',
    timestamp: new Date().toISOString(),
  });
});

// Route Registrations
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));
app.use('/api/budgets', require('./routes/budgetRoutes'));
app.use('/api/goals', require('./routes/goalRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Centralized Error Handling
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
  try {
    await connectDB();

    // Automatically seed default demo user if desired or running locally
    if (process.env.AUTO_SEED !== 'false') {
      try {
        await seedDemoData();
      } catch (seedErr) {
        console.warn('Auto-seed notice:', seedErr.message);
      }
    }

    const server = app.listen(PORT, () => {
      console.log(`=========================================`);
      console.log(` SpendWise API Server Active             `);
      console.log(` URL: http://localhost:${PORT}             `);
      console.log(` Health: http://localhost:${PORT}/api/health`);
      console.log(` Demo Account: demo@spendwise.com        `);
      console.log(`=========================================`);
    });

    return server;
  } catch (error) {
    console.error('Failed to start SpendWise server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
