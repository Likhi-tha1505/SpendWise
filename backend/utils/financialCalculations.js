const Notification = require('../models/Notification');

/**
 * Helper to round to 2 decimal places avoiding float anomalies
 */
const round2 = (num) => Math.round((Number(num) + Number.EPSILON) * 100) / 100;

/**
 * Returns UTC start and end Date objects for a given year and month (1-12)
 */
const getMonthDateRange = (year, month) => {
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  // Last day of month
  const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
  return { start, end };
};

/**
 * Calculate financial totals
 */
const calculateTotals = (transactions) => {
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const t of transactions) {
    if (t.type === 'income') {
      totalIncome += t.amount;
    } else if (t.type === 'expense') {
      totalExpenses += t.amount;
    }
  }

  totalIncome = round2(totalIncome);
  totalExpenses = round2(totalExpenses);
  const netSavings = round2(totalIncome - totalExpenses);
  const savingsRate = totalIncome > 0 ? round2((netSavings / totalIncome) * 100) : 0;

  return {
    totalIncome,
    totalExpenses,
    netSavings,
    savingsRate: Math.max(0, savingsRate),
  };
};

/**
 * Aggregate expenses by category
 */
const groupByCategory = (transactions, type = 'expense') => {
  const map = {};
  for (const t of transactions) {
    if (t.type === type) {
      map[t.category] = (map[t.category] || 0) + t.amount;
    }
  }

  const results = Object.keys(map).map((category) => ({
    category,
    amount: round2(map[category]),
  }));

  // Sort descending by amount
  results.sort((a, b) => b.amount - a.amount);
  return results;
};

/**
 * Evaluates budget and creates notification if usage crosses 80% or 100% threshold
 */
const evaluateBudgetThreshold = async (budget, currentSpending) => {
  const usagePercentage = budget.limit > 0 ? round2((currentSpending / budget.limit) * 100) : 0;
  const notificationsCreated = [];

  // 100% Exceeded alert
  if (usagePercentage >= 100 && !budget.alertSent100) {
    const alert = await Notification.create({
      userId: budget.userId,
      title: 'Budget Limit Exceeded',
      message: `You have exceeded 100% of your budget for "${budget.category}". Total spent: ₹${currentSpending} of limit ₹${budget.limit}.`,
      type: 'danger',
      relatedCategory: budget.category,
    });
    budget.alertSent100 = true;
    budget.alertSent80 = true; // also mark 80 as covered
    await budget.save();
    notificationsCreated.push(alert);
  }
  // 80% Warning alert
  else if (usagePercentage >= 80 && usagePercentage < 100 && !budget.alertSent80) {
    const alert = await Notification.create({
      userId: budget.userId,
      title: 'Budget Warning (80% reached)',
      message: `You have utilized ${usagePercentage}% of your monthly budget for "${budget.category}". Remaining: ₹${round2(budget.limit - currentSpending)}.`,
      type: 'warning',
      relatedCategory: budget.category,
    });
    budget.alertSent80 = true;
    await budget.save();
    notificationsCreated.push(alert);
  }

  return {
    usagePercentage,
    remaining: round2(Math.max(0, budget.limit - currentSpending)),
    isOverBudget: currentSpending > budget.limit,
    overAmount: currentSpending > budget.limit ? round2(currentSpending - budget.limit) : 0,
    notificationsCreated,
  };
};

module.exports = {
  round2,
  getMonthDateRange,
  calculateTotals,
  groupByCategory,
  evaluateBudgetThreshold,
};
