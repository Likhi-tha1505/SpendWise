const { Transaction, INCOME_CATEGORIES, EXPENSE_CATEGORIES } = require('../models/Transaction');
const Budget = require('../models/Budget');
const { evaluateBudgetThreshold, round2 } = require('../utils/financialCalculations');

// @desc    Get all transactions with search, filters, sorting & pagination
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      type,
      category,
      search,
      startDate,
      endDate,
      sortBy = 'date',
      sortOrder = 'desc',
    } = req.query;

    const query = { userId: req.user._id };

    if (type && type !== 'all') {
      query.type = type;
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search && search.trim() !== '') {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [transactions, totalCount] = await Promise.all([
      Transaction.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
      Transaction.countDocuments(query),
    ]);

    // Also compute overall stats for this filtered view
    const allFiltered = await Transaction.find(query).select('amount type');
    let totalIncome = 0;
    let totalExpense = 0;
    for (const t of allFiltered) {
      if (t.type === 'income') totalIncome += t.amount;
      if (t.type === 'expense') totalExpense += t.amount;
    }

    res.status(200).json({
      success: true,
      count: transactions.length,
      totalCount,
      totalPages: Math.ceil(totalCount / limitNum) || 1,
      currentPage: pageNum,
      summary: {
        totalIncome: round2(totalIncome),
        totalExpense: round2(totalExpense),
        netFlow: round2(totalIncome - totalExpense),
      },
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single transaction by ID
// @route   GET /api/transactions/:id
// @access  Private
const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new transaction
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res, next) => {
  try {
    const { title, amount, type, category, date, description, isRecurring } = req.body;

    if (!title || !amount || !type || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, amount, type and category',
      });
    }

    const txDate = date ? new Date(date) : new Date();

    const transaction = await Transaction.create({
      userId: req.user._id,
      title: title.trim(),
      amount: round2(Number(amount)),
      type,
      category: category.trim(),
      date: txDate,
      description: description ? description.trim() : '',
      isRecurring: Boolean(isRecurring),
    });

    // If it is an expense, check if active monthly budget needs notification
    if (type === 'expense') {
      const txMonth = txDate.getMonth() + 1;
      const txYear = txDate.getFullYear();

      const budget = await Budget.findOne({
        userId: req.user._id,
        category: category.trim(),
        month: txMonth,
        year: txYear,
      });

      if (budget) {
        // Calculate total spent in this category for this month
        const startOfMonth = new Date(Date.UTC(txYear, txMonth - 1, 1, 0, 0, 0));
        const endOfMonth = new Date(Date.UTC(txYear, txMonth, 0, 23, 59, 59, 999));

        const monthCategoryTxs = await Transaction.find({
          userId: req.user._id,
          type: 'expense',
          category: category.trim(),
          date: { $gte: startOfMonth, $lte: endOfMonth },
        });

        const currentSpending = monthCategoryTxs.reduce((sum, item) => sum + item.amount, 0);
        await evaluateBudgetThreshold(budget, round2(currentSpending));
      }
    }

    res.status(201).json({
      success: true,
      message: 'Transaction recorded successfully',
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = async (req, res, next) => {
  try {
    let transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    const { title, amount, type, category, date, description, isRecurring } = req.body;

    if (title !== undefined) transaction.title = title.trim();
    if (amount !== undefined) transaction.amount = round2(Number(amount));
    if (type !== undefined) transaction.type = type;
    if (category !== undefined) transaction.category = category.trim();
    if (date !== undefined) transaction.date = new Date(date);
    if (description !== undefined) transaction.description = description.trim();
    if (isRecurring !== undefined) transaction.isRecurring = Boolean(isRecurring);

    await transaction.save();

    // Check budget threshold for updated transaction
    if (transaction.type === 'expense') {
      const txDate = new Date(transaction.date);
      const txMonth = txDate.getMonth() + 1;
      const txYear = txDate.getFullYear();

      const budget = await Budget.findOne({
        userId: req.user._id,
        category: transaction.category,
        month: txMonth,
        year: txYear,
      });

      if (budget) {
        const startOfMonth = new Date(Date.UTC(txYear, txMonth - 1, 1, 0, 0, 0));
        const endOfMonth = new Date(Date.UTC(txYear, txMonth, 0, 23, 59, 59, 999));

        const monthCategoryTxs = await Transaction.find({
          userId: req.user._id,
          type: 'expense',
          category: transaction.category,
          date: { $gte: startOfMonth, $lte: endOfMonth },
        });

        const currentSpending = monthCategoryTxs.reduce((sum, item) => sum + item.amount, 0);
        await evaluateBudgetThreshold(budget, round2(currentSpending));
      }
    }

    res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
      data: { id: req.params.id },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get categories taxonomy
// @route   GET /api/transactions/categories
// @access  Public
const getCategories = (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      income: INCOME_CATEGORIES,
      expense: EXPENSE_CATEGORIES,
    },
  });
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getCategories,
};
