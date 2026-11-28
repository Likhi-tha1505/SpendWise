const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { Transaction } = require('../models/Transaction');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const Notification = require('../models/Notification');
const { connectDB } = require('../config/db');

const seedDemoData = async (targetUserId = null) => {
  try {
    let user;

    if (targetUserId) {
      user = await User.findById(targetUserId);
    } else {
      user = await User.findOne({ email: 'demo@spendwise.com' });
      if (!user) {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash('SpendWise@123', salt);
        user = await User.create({
          name: 'Priya Sharma',
          email: 'demo@spendwise.com',
          passwordHash,
          currency: 'INR',
          monthlyIncomeTarget: 85000,
          profileBio: 'Product manager & personal finance enthusiast based in Bengaluru.',
        });
        console.log('Created default Demo User: demo@spendwise.com / SpendWise@123');
      }
    }

    const userId = user._id;

    // Check if user already has transactions
    const txCount = await Transaction.countDocuments({ userId });
    if (txCount > 0) {
      console.log(`User ${user.email} already has ${txCount} transactions. Skipping duplicate seed.`);
      return user;
    }

    console.log(`Seeding realistic demo financial records for ${user.email}...`);

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-indexed

    // Helper to generate date in a given month and day
    const makeDate = (monthOffset, day) => {
      const d = new Date(currentYear, currentMonth - monthOffset, day, 12, 0, 0);
      return d;
    };

    // 1. Transactions across the last 3 months
    const sampleTransactions = [
      // Current Month (offset 0)
      { title: 'Tech Mahindra Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: makeDate(0, 1), description: 'Net monthly direct deposit' },
      { title: 'Freelance UI Design Project', amount: 22000, type: 'income', category: 'Freelance', date: makeDate(0, 12), description: 'Fintech dashboard UX revamp' },
      { title: 'Mutual Fund Dividend', amount: 3500, type: 'income', category: 'Investment income', date: makeDate(0, 18), description: 'Nifty 50 Index Fund quarterly payout' },
      
      { title: 'Apartment Monthly Rent', amount: 25000, type: 'expense', category: 'Housing', date: makeDate(0, 2), description: '2BHK Koramangala maintenance included' },
      { title: 'Nature Basket Supermarket', amount: 4850, type: 'expense', category: 'Food', date: makeDate(0, 4), description: 'Monthly pantry & fresh produce groceries' },
      { title: 'Electricity & High-speed Wifi', amount: 2650, type: 'expense', category: 'Utilities', date: makeDate(0, 6), description: 'Bescom power bill & ACT Fibernet 300Mbps' },
      { title: 'Uber Commute to Office', amount: 1450, type: 'expense', category: 'Transportation', date: makeDate(0, 8), description: 'Weekly rides to tech park' },
      { title: 'Dining at The Bier Library', amount: 3200, type: 'expense', category: 'Food', date: makeDate(0, 11), description: 'Weekend dinner with colleagues' },
      { title: 'Uniqlo Winter Apparel', amount: 5400, type: 'expense', category: 'Shopping', date: makeDate(0, 14), description: 'Office formals and casual wear' },
      { title: 'Apollo Pharmacy & Dental Checkup', amount: 1800, type: 'expense', category: 'Healthcare', date: makeDate(0, 16), description: 'Annual routine health checkup' },
      { title: 'Netflix & Spotify Annual', amount: 1199, type: 'expense', category: 'Subscriptions', date: makeDate(0, 19), description: 'Family plan subscription renewal' },
      { title: 'BookMyShow Weekend Movie', amount: 950, type: 'expense', category: 'Entertainment', date: makeDate(0, 21), description: 'IMAX movie tickets and snacks' },
      { title: 'Online Course - Advanced System Design', amount: 3499, type: 'expense', category: 'Education', date: makeDate(0, 23), description: 'Certification course on microservices' },

      // Previous Month (offset 1)
      { title: 'Tech Mahindra Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: makeDate(1, 1), description: 'Net monthly direct deposit' },
      { title: 'Consulting Honorarium', amount: 15000, type: 'income', category: 'Freelance', date: makeDate(1, 15), description: 'React architecture code audit' },
      { title: 'Apartment Monthly Rent', amount: 25000, type: 'expense', category: 'Housing', date: makeDate(1, 2), description: 'Monthly rent transfer' },
      { title: 'Supermarket Groceries', amount: 5600, type: 'expense', category: 'Food', date: makeDate(1, 5), description: 'Monthly organic grocery restock' },
      { title: 'Utilities & Gas Bill', amount: 2400, type: 'expense', category: 'Utilities', date: makeDate(1, 7), description: 'Gas cylinder and utility bill' },
      { title: 'Metro Smart Card & Fuel', amount: 3100, type: 'expense', category: 'Transportation', date: makeDate(1, 10), description: 'Monthly travel expenses' },
      { title: 'Weekend Dining & Cafes', amount: 4200, type: 'expense', category: 'Food', date: makeDate(1, 13), description: 'Artisan bakery & restaurant visits' },
      { title: 'Amazon Electronics Purchase', amount: 8900, type: 'expense', category: 'Shopping', date: makeDate(1, 17), description: 'Ergonomic keyboard & monitor arm' },
      { title: 'Health Insurance Annual Premium', amount: 6500, type: 'expense', category: 'Healthcare', date: makeDate(1, 20), description: 'Personal health insurance top-up' },
      { title: 'Concert Passes', amount: 2500, type: 'expense', category: 'Entertainment', date: makeDate(1, 24), description: 'Live music festival tickets' },

      // Two Months Ago (offset 2)
      { title: 'Tech Mahindra Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: makeDate(2, 1), description: 'Salary deposit' },
      { title: 'Quarterly Project Performance Bonus', amount: 25000, type: 'income', category: 'Salary', date: makeDate(2, 20), description: 'Q3 excellence award bonus' },
      { title: 'Apartment Monthly Rent', amount: 25000, type: 'expense', category: 'Housing', date: makeDate(2, 2), description: 'Monthly rent transfer' },
      { title: 'Pantry Groceries', amount: 4900, type: 'expense', category: 'Food', date: makeDate(2, 6), description: 'Essential groceries' },
      { title: 'Utilities & Water Board', amount: 2100, type: 'expense', category: 'Utilities', date: makeDate(2, 8), description: 'Utility bills' },
      { title: 'Vehicle Servicing & Fuel', amount: 4500, type: 'expense', category: 'Transportation', date: makeDate(2, 12), description: 'Bi-annual car service' },
      { title: 'Clothing & Footwear', amount: 6200, type: 'expense', category: 'Shopping', date: makeDate(2, 18), description: 'Footwear & sportswear' },
    ];

    await Transaction.insertMany(
      sampleTransactions.map((tx) => ({ ...tx, userId }))
    );

    // 2. Monthly Budgets for current month
    const curM = currentMonth + 1;
    const curY = currentYear;

    const sampleBudgets = [
      { category: 'Food', limit: 12000, month: curM, year: curY },
      { category: 'Housing', limit: 26000, month: curM, year: curY },
      { category: 'Transportation', limit: 5000, month: curM, year: curY },
      { category: 'Shopping', limit: 8000, month: curM, year: curY },
      { category: 'Utilities', limit: 4000, month: curM, year: curY },
      { category: 'Entertainment', limit: 3500, month: curM, year: curY },
    ];

    for (const b of sampleBudgets) {
      await Budget.findOneAndUpdate(
        { userId, category: b.category, month: b.month, year: b.year },
        { ...b, userId },
        { upsert: true, new: true }
      );
    }

    // 3. Savings Goals
    const sampleGoals = [
      {
        title: 'Emergency Safety Reserve',
        description: '6 months of living expenses safely deposited in high-yield liquid funds',
        targetAmount: 200000,
        currentAmount: 145000,
        deadline: new Date(currentYear + 1, 5, 30),
        status: 'in_progress',
        contributions: [
          { amount: 50000, date: makeDate(2, 5), note: 'Initial deposit from bonus' },
          { amount: 45000, date: makeDate(1, 10), note: 'Monthly savings transfer' },
          { amount: 50000, date: makeDate(0, 15), note: 'Freelance surplus contribution' },
        ],
      },
      {
        title: 'MacBook Pro M3 Max Upgrade',
        description: 'Pro workstation for development and mobile app builds',
        targetAmount: 180000,
        currentAmount: 120000,
        deadline: new Date(currentYear, currentMonth + 3, 15),
        status: 'in_progress',
        contributions: [
          { amount: 60000, date: makeDate(1, 18), note: 'Quarterly bonus allocation' },
          { amount: 60000, date: makeDate(0, 20), note: 'Project milestone payout' },
        ],
      },
      {
        title: 'Annual Japan Vacation',
        description: 'Autumn foliage trip to Tokyo and Kyoto',
        targetAmount: 150000,
        currentAmount: 150000,
        deadline: makeDate(0, 5),
        status: 'completed',
        contributions: [
          { amount: 80000, date: makeDate(2, 10), note: 'Flight & rail pass savings' },
          { amount: 70000, date: makeDate(1, 25), note: 'Hotel reservations covered' },
        ],
      },
    ];

    for (const g of sampleGoals) {
      await SavingsGoal.findOneAndUpdate(
        { userId, title: g.title },
        { ...g, userId },
        { upsert: true, new: true }
      );
    }

    // 4. Notifications
    const sampleNotifications = [
      {
        title: 'Goal Achieved!',
        message: 'Congratulations! You reached 100% of your savings goal "Annual Japan Vacation" of ₹1,50,000!',
        type: 'success',
        isRead: false,
      },
      {
        title: 'Budget Alert (Shopping at 67%)',
        message: 'Your monthly spending in Shopping has reached ₹5,400 of your ₹8,000 limit.',
        type: 'info',
        isRead: false,
        relatedCategory: 'Shopping',
      },
      {
        title: 'Salary Credited',
        message: 'Income transaction "Tech Mahindra Monthly Salary" of ₹85,000 recorded.',
        type: 'success',
        isRead: true,
      },
    ];

    for (const n of sampleNotifications) {
      await Notification.create({ ...n, userId });
    }

    console.log('Seed demo data populated successfully.');
    return user;
  } catch (error) {
    console.error('Error seeding demo data:', error.message);
  }
};

// Standalone execution support
if (require.main === module) {
  require('dotenv').config();
  connectDB().then(async () => {
    await seedDemoData();
    process.exit(0);
  });
}

module.exports = { seedDemoData };
