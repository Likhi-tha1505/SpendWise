const Budget = require('../models/Budget');
const { Transaction } = require('../models/Transaction');
const { getMonthDateRange, round2, evaluateBudgetThreshold } = require('../utils/financialCalculations');

// @desc    Get all budgets for a given month and year with live calculated spending
// @route   GET /api/budgets
// @access  Private
const getBudgets = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.query.year, 10) || now.getFullYear();

    const budgets = await Budget.find({
      userId: req.user._id,
      month,
      year,
    });

    const { start, end } = getMonthDateRange(year, month);

    // Fetch all expenses in this month to compute category totals
    const expenses = await Transaction.find({
      userId: req.user._id,
      type: 'expense',
      date: { $gte: start, $lte: end },
    });

    // Map spending by category
    const spendingMap = {};
    for (const exp of expenses) {
      spendingMap[exp.category] = (spendingMap[exp.category] || 0) + exp.amount;
    }

    let totalBudgeted = 0;
    let totalSpentInBudgets = 0;

    const enrichedBudgets = await Promise.all(
      budgets.map(async (b) => {
        const spent = round2(spendingMap[b.category] || 0);
        totalBudgeted += b.limit;
        totalSpentInBudgets += spent;

        const evalResult = await evaluateBudgetThreshold(b, spent);

        return {
          _id: b._id,
          category: b.category,
          limit: b.limit,
          month: b.month,
          year: b.year,
          spent,
          remaining: evalResult.remaining,
          usagePercentage: evalResult.usagePercentage,
          isOverBudget: evalResult.isOverBudget,
          overAmount: evalResult.overAmount,
          status: evalResult.isOverBudget
            ? 'danger'
            : evalResult.usagePercentage >= 80
            ? 'warning'
            : 'normal',
          createdAt: b.createdAt,
        };
      })
    );

    totalBudgeted = round2(totalBudgeted);
    totalSpentInBudgets = round2(totalSpentInBudgets);

    res.status(200).json({
      success: true,
      month,
      year,
      summary: {
        totalBudgeted,
        totalSpent: totalSpentInBudgets,
        totalRemaining: round2(Math.max(0, totalBudgeted - totalSpentInBudgets)),
        overallUsagePercentage:
          totalBudgeted > 0 ? round2((totalSpentInBudgets / totalBudgeted) * 100) : 0,
      },
      data: enrichedBudgets,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new budget
// @route   POST /api/budgets
// @access  Private
const createBudget = async (req, res, next) => {
  try {
    const { category, limit, month, year } = req.body;

    if (!category || !limit) {
      return res.status(400).json({
        success: false,
        message: 'Category and budget limit are required',
      });
    }

    const now = new Date();
    const targetMonth = month ? parseInt(month, 10) : now.getMonth() + 1;
    const targetYear = year ? parseInt(year, 10) : now.getFullYear();

    const existingBudget = await Budget.findOne({
      userId: req.user._id,
      category: category.trim(),
      month: targetMonth,
      year: targetYear,
    });

    if (existingBudget) {
      return res.status(400).json({
        success: false,
        message: `A budget for category "${category}" already exists for ${targetMonth}/${targetYear}. Please edit the existing budget.`,
      });
    }

    const budget = await Budget.create({
      userId: req.user._id,
      category: category.trim(),
      limit: round2(Number(limit)),
      month: targetMonth,
      year: targetYear,
    });

    // Calculate initial spending
    const { start, end } = getMonthDateRange(targetYear, targetMonth);
    const categoryTxs = await Transaction.find({
      userId: req.user._id,
      type: 'expense',
      category: category.trim(),
      date: { $gte: start, $lte: end },
    });

    const spent = round2(categoryTxs.reduce((sum, item) => sum + item.amount, 0));
    const evalResult = await evaluateBudgetThreshold(budget, spent);

    res.status(201).json({
      success: true,
      message: 'Budget created successfully',
      data: {
        _id: budget._id,
        category: budget.category,
        limit: budget.limit,
        month: budget.month,
        year: budget.year,
        spent,
        remaining: evalResult.remaining,
        usagePercentage: evalResult.usagePercentage,
        isOverBudget: evalResult.isOverBudget,
        overAmount: evalResult.overAmount,
        status: evalResult.isOverBudget
          ? 'danger'
          : evalResult.usagePercentage >= 80
          ? 'warning'
          : 'normal',
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update budget
// @route   PUT /api/budgets/:id
// @access  Private
const updateBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    const { limit } = req.body;
    if (limit !== undefined) {
      budget.limit = round2(Number(limit));
      // Reset alerts if new limit is higher so future alerts work
      budget.alertSent80 = false;
      budget.alertSent100 = false;
    }

    await budget.save();

    // Re-calculate spending
    const { start, end } = getMonthDateRange(budget.year, budget.month);
    const categoryTxs = await Transaction.find({
      userId: req.user._id,
      type: 'expense',
      category: budget.category,
      date: { $gte: start, $lte: end },
    });

    const spent = round2(categoryTxs.reduce((sum, item) => sum + item.amount, 0));
    const evalResult = await evaluateBudgetThreshold(budget, spent);

    res.status(200).json({
      success: true,
      message: 'Budget updated successfully',
      data: {
        _id: budget._id,
        category: budget.category,
        limit: budget.limit,
        month: budget.month,
        year: budget.year,
        spent,
        remaining: evalResult.remaining,
        usagePercentage: evalResult.usagePercentage,
        isOverBudget: evalResult.isOverBudget,
        overAmount: evalResult.overAmount,
        status: evalResult.isOverBudget
          ? 'danger'
          : evalResult.usagePercentage >= 80
          ? 'warning'
          : 'normal',
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Budget deleted successfully',
      data: { id: req.params.id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
};
