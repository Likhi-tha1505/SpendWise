const { Transaction } = require('../models/Transaction');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const { getMonthDateRange, round2, groupByCategory } = require('../utils/financialCalculations');

// @desc    Get consolidated dashboard metrics and glance widgets
// @route   GET /api/dashboard
// @access  Private
const getDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.query.year, 10) || now.getFullYear();

    // 1. Current Month Date Range & Transactions
    const { start: currentStart, end: currentEnd } = getMonthDateRange(year, month);

    const currentTxs = await Transaction.find({
      userId: req.user._id,
      date: { $gte: currentStart, $lte: currentEnd },
    }).sort({ date: -1 });

    let totalIncome = 0;
    let totalExpenses = 0;
    for (const t of currentTxs) {
      if (t.type === 'income') totalIncome += t.amount;
      if (t.type === 'expense') totalExpenses += t.amount;
    }
    totalIncome = round2(totalIncome);
    totalExpenses = round2(totalExpenses);
    const totalSavings = round2(totalIncome - totalExpenses);
    const totalBalance = totalSavings; // Period cash balance

    // 2. Previous Month Comparison
    let prevMonth = month - 1;
    let prevYear = year;
    if (prevMonth === 0) {
      prevMonth = 12;
      prevYear -= 1;
    }
    const { start: prevStart, end: prevEnd } = getMonthDateRange(prevYear, prevMonth);
    const prevTxs = await Transaction.find({
      userId: req.user._id,
      date: { $gte: prevStart, $lte: prevEnd },
    });

    let prevIncome = 0;
    let prevExpenses = 0;
    for (const t of prevTxs) {
      if (t.type === 'income') prevIncome += t.amount;
      if (t.type === 'expense') prevExpenses += t.amount;
    }
    prevIncome = round2(prevIncome);
    prevExpenses = round2(prevExpenses);
    const prevSavings = round2(prevIncome - prevExpenses);

    // Percentage deltas
    const incomeChangePercent = prevIncome > 0
      ? round2(((totalIncome - prevIncome) / prevIncome) * 100)
      : totalIncome > 0 ? 100 : 0;

    const expenseChangePercent = prevExpenses > 0
      ? round2(((totalExpenses - prevExpenses) / prevExpenses) * 100)
      : totalExpenses > 0 ? 100 : 0;

    const savingsChangePercent = prevSavings !== 0
      ? round2(((totalSavings - prevSavings) / Math.abs(prevSavings)) * 100)
      : totalSavings > 0 ? 100 : 0;

    // 3. Category Breakdown (Current month)
    const categoryBreakdown = groupByCategory(currentTxs, 'expense');

    // 4. Six-Month Trend Chart Series
    const trendChart = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (let i = 5; i >= 0; i--) {
      let m = month - i;
      let y = year;
      while (m <= 0) {
        m += 12;
        y -= 1;
      }
      const range = getMonthDateRange(y, m);
      const mTxs = await Transaction.find({
        userId: req.user._id,
        date: { $gte: range.start, $lte: range.end },
      });

      let inc = 0;
      let exp = 0;
      for (const t of mTxs) {
        if (t.type === 'income') inc += t.amount;
        if (t.type === 'expense') exp += t.amount;
      }
      trendChart.push({
        monthName: `${monthNames[m - 1]}`,
        income: round2(inc),
        expense: round2(exp),
        net: round2(inc - exp),
      });
    }

    // 5. Recent 5 Transactions
    const recentTransactions = await Transaction.find({ userId: req.user._id })
      .sort({ date: -1, createdAt: -1 })
      .limit(5);

    // 6. Active Budgets Overview
    const budgets = await Budget.find({
      userId: req.user._id,
      month,
      year,
    });

    const budgetOverview = budgets.map((b) => {
      const spent = currentTxs
        .filter((t) => t.type === 'expense' && t.category === b.category)
        .reduce((sum, item) => sum + item.amount, 0);

      const usagePercentage = b.limit > 0 ? round2((spent / b.limit) * 100) : 0;
      return {
        _id: b._id,
        category: b.category,
        limit: b.limit,
        spent: round2(spent),
        remaining: round2(Math.max(0, b.limit - spent)),
        usagePercentage,
        isOverBudget: spent > b.limit,
      };
    });

    // 7. Active Savings Goals Overview
    const savingsGoals = await SavingsGoal.find({
      userId: req.user._id,
    })
      .sort({ status: 1, deadline: 1 })
      .limit(4);

    const goalsOverview = savingsGoals.map((g) => ({
      _id: g._id,
      title: g.title,
      targetAmount: g.targetAmount,
      currentAmount: g.currentAmount,
      percentage: g.targetAmount > 0
        ? Math.min(100, round2((g.currentAmount / g.targetAmount) * 100))
        : 0,
      deadline: g.deadline,
      status: g.status,
    }));

    res.status(200).json({
      success: true,
      month,
      year,
      metrics: {
        totalBalance,
        totalIncome,
        totalExpenses,
        totalSavings,
        previousMonth: {
          income: prevIncome,
          expenses: prevExpenses,
          savings: prevSavings,
        },
        changes: {
          incomeChangePercent,
          expenseChangePercent,
          savingsChangePercent,
        },
      },
      trendChart,
      categoryBreakdown,
      recentTransactions,
      budgetOverview,
      goalsOverview,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
