const { Transaction } = require('../models/Transaction');
const { getMonthDateRange, round2, groupByCategory } = require('../utils/financialCalculations');

// @desc    Get detailed financial report for monthly or custom date range
// @route   GET /api/reports/monthly
// @access  Private
const getFinancialReport = async (req, res, next) => {
  try {
    const { month, year, startDate, endDate, reportType = 'monthly' } = req.query;

    let rangeStart;
    let rangeEnd;
    let periodLabel = '';

    const now = new Date();
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    if (reportType === 'custom' && startDate && endDate) {
      rangeStart = new Date(startDate);
      rangeEnd = new Date(endDate);
      rangeEnd.setHours(23, 59, 59, 999);
      periodLabel = `${rangeStart.toLocaleDateString()} to ${rangeEnd.toLocaleDateString()}`;
    } else {
      const targetMonth = parseInt(month, 10) || now.getMonth() + 1;
      const targetYear = parseInt(year, 10) || now.getFullYear();
      const range = getMonthDateRange(targetYear, targetMonth);
      rangeStart = range.start;
      rangeEnd = range.end;
      periodLabel = `${monthNames[targetMonth - 1]} ${targetYear}`;
    }

    const transactions = await Transaction.find({
      userId: req.user._id,
      date: { $gte: rangeStart, $lte: rangeEnd },
    }).sort({ date: -1 });

    let totalIncome = 0;
    let totalExpenses = 0;
    const incomeItems = [];
    const expenseItems = [];

    for (const t of transactions) {
      if (t.type === 'income') {
        totalIncome += t.amount;
        incomeItems.push(t);
      } else if (t.type === 'expense') {
        totalExpenses += t.amount;
        expenseItems.push(t);
      }
    }

    totalIncome = round2(totalIncome);
    totalExpenses = round2(totalExpenses);
    const netSavings = round2(totalIncome - totalExpenses);
    const savingsRate = totalIncome > 0 ? round2((netSavings / totalIncome) * 100) : 0;

    // Category summaries
    const expenseCategories = groupByCategory(transactions, 'expense').map((cat) => ({
      ...cat,
      percentage: totalExpenses > 0 ? round2((cat.amount / totalExpenses) * 100) : 0,
      count: expenseItems.filter((e) => e.category === cat.category).length,
    }));

    const incomeCategories = groupByCategory(transactions, 'income').map((cat) => ({
      ...cat,
      percentage: totalIncome > 0 ? round2((cat.amount / totalIncome) * 100) : 0,
      count: incomeItems.filter((i) => i.category === cat.category).length,
    }));

    res.status(200).json({
      success: true,
      reportInfo: {
        periodLabel,
        generatedAt: new Date().toISOString(),
        userName: req.user.name,
        userEmail: req.user.email,
        currency: req.user.currency || 'INR',
      },
      summary: {
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        transactionCount: transactions.length,
        incomeCount: incomeItems.length,
        expenseCount: expenseItems.length,
      },
      expenseCategories,
      incomeCategories,
      transactions: transactions.map((t) => ({
        _id: t._id,
        date: t.date,
        title: t.title,
        type: t.type,
        category: t.category,
        amount: t.amount,
        description: t.description,
      })),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getFinancialReport };
