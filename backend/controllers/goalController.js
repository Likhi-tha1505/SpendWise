const SavingsGoal = require('../models/SavingsGoal');
const Notification = require('../models/Notification');
const { round2 } = require('../utils/financialCalculations');

// @desc    Get all savings goals with calculated progress metrics
// @route   GET /api/goals
// @access  Private
const getGoals = async (req, res, next) => {
  try {
    const goals = await SavingsGoal.find({ userId: req.user._id }).sort({
      status: 1, // 'in_progress' comes before 'completed'
      deadline: 1,
    });

    const now = new Date();

    const formattedGoals = goals.map((g) => {
      const remainingAmount = round2(Math.max(0, g.targetAmount - g.currentAmount));
      const percentage = g.targetAmount > 0
        ? Math.min(100, round2((g.currentAmount / g.targetAmount) * 100))
        : 0;

      const deadlineDate = new Date(g.deadline);
      const diffTime = deadlineDate.getTime() - now.getTime();
      const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      return {
        _id: g._id,
        title: g.title,
        description: g.description,
        targetAmount: g.targetAmount,
        currentAmount: g.currentAmount,
        remainingAmount,
        percentage,
        deadline: g.deadline,
        daysRemaining,
        isOverdue: daysRemaining < 0 && g.status !== 'completed',
        status: g.status,
        contributions: g.contributions.sort((a, b) => new Date(b.date) - new Date(a.date)),
        createdAt: g.createdAt,
      };
    });

    // Summary stats
    let totalTarget = 0;
    let totalSaved = 0;
    let completedCount = 0;
    let inProgressCount = 0;

    formattedGoals.forEach((g) => {
      totalTarget += g.targetAmount;
      totalSaved += g.currentAmount;
      if (g.status === 'completed') completedCount++;
      else inProgressCount++;
    });

    res.status(200).json({
      success: true,
      summary: {
        totalTarget: round2(totalTarget),
        totalSaved: round2(totalSaved),
        overallProgress: totalTarget > 0 ? round2((totalSaved / totalTarget) * 100) : 0,
        completedCount,
        inProgressCount,
      },
      data: formattedGoals,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new savings goal
// @route   POST /api/goals
// @access  Private
const createGoal = async (req, res, next) => {
  try {
    const { title, description, targetAmount, initialSavings = 0, deadline } = req.body;

    if (!title || !targetAmount || !deadline) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, target amount and deadline date',
      });
    }

    const target = round2(Number(targetAmount));
    const initial = round2(Number(initialSavings) || 0);

    if (target <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Target amount must be greater than zero',
      });
    }

    const contributions = [];
    if (initial > 0) {
      contributions.push({
        amount: initial,
        date: new Date(),
        note: 'Initial deposit',
      });
    }

    const status = initial >= target ? 'completed' : 'in_progress';

    const goal = await SavingsGoal.create({
      userId: req.user._id,
      title: title.trim(),
      description: description ? description.trim() : '',
      targetAmount: target,
      currentAmount: initial,
      deadline: new Date(deadline),
      status,
      contributions,
    });

    res.status(201).json({
      success: true,
      message: 'Savings goal created successfully',
      data: goal,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a savings goal
// @route   PUT /api/goals/:id
// @access  Private
const updateGoal = async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Savings goal not found',
      });
    }

    const { title, description, targetAmount, deadline } = req.body;

    if (title !== undefined) goal.title = title.trim();
    if (description !== undefined) goal.description = description.trim();
    if (targetAmount !== undefined) {
      goal.targetAmount = round2(Number(targetAmount));
      if (goal.currentAmount >= goal.targetAmount) {
        goal.status = 'completed';
      } else {
        goal.status = 'in_progress';
      }
    }
    if (deadline !== undefined) goal.deadline = new Date(deadline);

    await goal.save();

    res.status(200).json({
      success: true,
      message: 'Savings goal updated successfully',
      data: goal,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a savings goal
// @route   DELETE /api/goals/:id
// @access  Private
const deleteGoal = async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Savings goal not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Savings goal deleted successfully',
      data: { id: req.params.id },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add contribution to a savings goal
// @route   POST /api/goals/:id/contribute
// @access  Private
const addContribution = async (req, res, next) => {
  try {
    const { amount, note, date } = req.body;

    const contribAmount = round2(Number(amount));
    if (!contribAmount || contribAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Contribution amount must be greater than zero',
      });
    }

    const goal = await SavingsGoal.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Savings goal not found',
      });
    }

    const remaining = round2(goal.targetAmount - goal.currentAmount);
    if (contribAmount > remaining && remaining > 0) {
      return res.status(400).json({
        success: false,
        message: `Contribution of ₹${contribAmount} exceeds the remaining goal amount of ₹${remaining}. You can contribute up to ₹${remaining}.`,
      });
    }

    goal.contributions.push({
      amount: contribAmount,
      date: date ? new Date(date) : new Date(),
      note: note ? note.trim() : 'Manual contribution',
    });

    goal.currentAmount = round2(goal.currentAmount + contribAmount);

    let completedJustNow = false;
    if (goal.currentAmount >= goal.targetAmount && goal.status !== 'completed') {
      goal.status = 'completed';
      completedJustNow = true;

      await Notification.create({
        userId: req.user._id,
        title: 'Goal Achieved!',
        message: `Congratulations! You reached your savings goal "${goal.title}" of ₹${goal.targetAmount}!`,
        type: 'success',
      });
    }

    await goal.save();

    res.status(200).json({
      success: true,
      message: completedJustNow
        ? `Goal completed! You saved ₹${goal.targetAmount}!`
        : `Added contribution of ₹${contribAmount} to "${goal.title}"`,
      data: goal,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  addContribution,
};
