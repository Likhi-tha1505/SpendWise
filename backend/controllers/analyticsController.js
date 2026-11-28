const { Transaction } = require('../models/Transaction');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const { getMonthDateRange, round2, groupByCategory } = require('../utils/financialCalculations');

// @desc    Get detailed financial analytics and data-driven insights
// @route   GET /api/analytics
// @access  Private
const getAnalytics = async (req, res, next) => {
  try {
    const now = new Date();
    const currentMonth = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const currentYear = parseInt(req.query.year, 10) || now.getFullYear();

    // 1. Current Month Transactions
    const { start: currentStart, end: currentEnd } = getMonthDateRange(currentYear, currentMonth);
    const currentTransactions = await Transaction.find({
      userId: req.user._id,
      date: { $gte: currentStart, $lte: currentEnd },
    });

    let currentIncome = 0;
    let currentExpense = 0;
    for (const t of currentTransactions) {
      if (t.type === 'income') currentIncome += t.amount;
      if (t.type === 'expense') currentExpense += t.amount;
    }
    currentIncome = round2(currentIncome);
    currentExpense = round2(currentExpense);
    const currentNetSavings = round2(currentIncome - currentExpense);
    const currentSavingsRate = currentIncome > 0 ? round2((currentNetSavings / currentIncome) * 100) : 0;

    // 2. Previous Month Transactions (for comparison)
    let prevMonth = currentMonth - 1;
    let prevYear = currentYear;
    if (prevMonth === 0) {
      prevMonth = 12;
      prevYear -= 1;
    }
    const { start: prevStart, end: prevEnd } = getMonthDateRange(prevYear, prevMonth);
    const prevTransactions = await Transaction.find({
      userId: req.user._id,
      date: { $gte: prevStart, $lte: prevEnd },
    });

    let prevIncome = 0;
    let prevExpense = 0;
    for (const t of prevTransactions) {
      if (t.type === 'income') prevIncome += t.amount;
      if (t.type === 'expense') prevExpense += t.amount;
    }
    prevIncome = round2(prevIncome);
    prevExpense = round2(prevExpense);
    const prevNetSavings = round2(prevIncome - prevExpense);

    // Delta calculations
    const expenseDeltaPercent = prevExpense > 0
      ? round2(((currentExpense - prevExpense) / prevExpense) * 100)
      : 0;
    const incomeDeltaPercent = prevIncome > 0
      ? round2(((currentIncome - prevIncome) / prevIncome) * 100)
      : 0;

    // 3. Category Breakdown for current month
    const categoryExpenses = groupByCategory(currentTransactions, 'expense');
    const categoryIncomes = groupByCategory(currentTransactions, 'income');

    const totalExp = currentExpense || 1;
    const categoryWithShare = categoryExpenses.map((cat) => ({
      category: cat.category,
      amount: cat.amount,
      percentage: round2((cat.amount / totalExp) * 100),
    }));

    // 4. Six Months Trend History (Past 6 calendar months up to selected month)
    const monthlyTrends = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let i = 5; i >= 0; i--) {
      let m = currentMonth - i;
      let y = currentYear;
      while (m <= 0) {
        m += 12;
        y -= 1;
      }

      const { start, end } = getMonthDateRange(y, m);
      const mTransactions = await Transaction.find({
        userId: req.user._id,
        date: { $gte: start, $lte: end },
      });

      let inc = 0;
      let exp = 0;
      for (const t of mTransactions) {
        if (t.type === 'income') inc += t.amount;
        if (t.type === 'expense') exp += t.amount;
      }
      inc = round2(inc);
      exp = round2(exp);
      const sav = round2(inc - exp);

      monthlyTrends.push({
        monthName: `${monthNames[m - 1]} ${String(y).slice(2)}`,
        month: m,
        year: y,
        income: inc,
        expense: exp,
        savings: sav,
      });
    }

    // 5. Weekly Spending Distribution for current month (4 weeks)
    const weeklyData = [
      { week: 'Week 1 (1-7)', expense: 0, income: 0 },
      { week: 'Week 2 (8-14)', expense: 0, income: 0 },
      { week: 'Week 3 (15-21)', expense: 0, income: 0 },
      { week: 'Week 4+ (22+)', expense: 0, income: 0 },
    ];

    for (const t of currentTransactions) {
      const day = new Date(t.date).getUTCDate();
      let index = 0;
      if (day <= 7) index = 0;
      else if (day <= 14) index = 1;
      else if (day <= 21) index = 2;
      else index = 3;

      if (t.type === 'expense') weeklyData[index].expense += t.amount;
      if (t.type === 'income') weeklyData[index].income += t.amount;
    }

    weeklyData.forEach((w) => {
      w.expense = round2(w.expense);
      w.income = round2(w.income);
    });

    // 6. Data-Driven Financial Insights
    const insights = [];

    // Highest category insight
    if (categoryWithShare.length > 0) {
      const topCat = categoryWithShare[0];
      insights.push({
        type: 'highlight',
        title: 'Largest Expense Driver',
        description: `Your highest spending category this month is "${topCat.category}" at ₹${topCat.amount} (${topCat.percentage}% of all expenses).`,
        category: topCat.category,
      });
    }

    // Month-over-month expense change
    if (prevExpense > 0) {
      if (currentExpense < prevExpense) {
        insights.push({
          type: 'positive',
          title: 'Lower Spending Trend',
          description: `Total expenses are down by ${Math.abs(expenseDeltaPercent)}% compared to last month (₹${currentExpense} vs ₹${prevExpense}).`,
        });
      } else if (currentExpense > prevExpense) {
        insights.push({
          type: 'warning',
          title: 'Spending Acceleration',
          description: `Expenses increased by ${expenseDeltaPercent}% compared to last month. Keep an eye on non-essential categories.`,
        });
      }
    }

    // Savings rate insight
    if (currentIncome > 0) {
      if (currentSavingsRate >= 20) {
        insights.push({
          type: 'positive',
          title: 'Strong Savings Habit',
          description: `You are currently saving ${currentSavingsRate}% of your income, surpassing the recommended 20% benchmark.`,
        });
      } else if (currentSavingsRate > 0) {
        insights.push({
          type: 'info',
          title: 'Moderate Savings Rate',
          description: `Your savings rate is ${currentSavingsRate}%. Consider trimming discretionary categories to approach a 20%+ target.`,
        });
      } else {
        insights.push({
          type: 'danger',
          title: 'Deficit Alert',
          description: `Your expenses exceed your income this month by ₹${Math.abs(currentNetSavings)}. Review active budgets immediately.`,
        });
      }
    }

    // Budget compliance insight
    const budgets = await Budget.find({
      userId: req.user._id,
      month: currentMonth,
      year: currentYear,
    });

    if (budgets.length > 0) {
      let overCount = 0;
      for (const b of budgets) {
        const spent = categoryExpenses.find((c) => c.category === b.category)?.amount || 0;
        if (spent > b.limit) overCount++;
      }
      if (overCount === 0) {
        insights.push({
          type: 'positive',
          title: 'Budget Discipline',
          description: `All ${budgets.length} of your monitored budget categories are currently within their limits!`,
        });
      } else {
        insights.push({
          type: 'warning',
          title: 'Budget Breaches',
          description: `${overCount} out of ${budgets.length} budgets have exceeded their assigned monthly spending limits.`,
        });
      }
    }

    res.status(200).json({
      success: true,
      month: currentMonth,
      year: currentYear,
      metrics: {
        currentIncome,
        currentExpense,
        currentNetSavings,
        currentSavingsRate,
        prevIncome,
        prevExpense,
        prevNetSavings,
        expenseDeltaPercent,
        incomeDeltaPercent,
      },
      categoryExpenses: categoryWithShare,
      categoryIncomes,
      monthlyTrends,
      weeklyData,
      insights,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAnalytics };
