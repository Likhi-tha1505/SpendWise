import React, { useState, useEffect } from 'react';
import {
  Plus,
  PieChart,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Edit2,
  Calendar,
  Layers,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import api from '../services/api';
import { formatCurrency, getCategoryColor } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const EXPENSE_CATEGORIES = [
  'Food',
  'Transportation',
  'Shopping',
  'Education',
  'Healthcare',
  'Entertainment',
  'Housing',
  'Utilities',
  'Subscriptions',
  'Other expenses',
];

const BudgetsPage = () => {
  const { user } = useAuth();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState({
    totalBudgeted: 0,
    totalSpent: 0,
    totalRemaining: 0,
    overallUsagePercentage: 0,
  });
  const [loading, setLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    category: 'Food',
    limit: '',
  });

  const fetchBudgets = async (m, y) => {
    setLoading(true);
    try {
      const res = await api.get(`/budgets?month=${m}&year=${y}`);
      if (res.data.success) {
        setBudgets(res.data.data);
        setSummary(res.data.summary);
      }
    } catch (err) {
      console.error(err);
      toast.error('Could not load monthly budgets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear]);

  const handlePeriodChange = (m, y) => {
    setSelectedMonth(m);
    setSelectedYear(y);
  };

  const openCreateModal = () => {
    setEditingBudget(null);
    // Find first unused category for convenience
    const existingCats = budgets.map((b) => b.category);
    const firstUnused = EXPENSE_CATEGORIES.find((c) => !existingCats.includes(c)) || EXPENSE_CATEGORIES[0];
    setFormData({
      category: firstUnused,
      limit: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (b) => {
    setEditingBudget(b);
    setFormData({
      category: b.category,
      limit: b.limit,
    });
    setIsModalOpen(true);
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (!formData.limit || Number(formData.limit) <= 0) {
      toast.error('Please enter a valid monthly spending limit');
      return;
    }

    try {
      if (editingBudget) {
        await api.put(`/budgets/${editingBudget._id}`, { limit: formData.limit });
        toast.success(`Updated ${editingBudget.category} budget`);
      } else {
        await api.post('/budgets', {
          category: formData.category,
          limit: formData.limit,
          month: selectedMonth,
          year: selectedYear,
        });
        toast.success(`Created budget for ${formData.category}`);
      }
      setIsModalOpen(false);
      fetchBudgets(selectedMonth, selectedYear);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save budget');
    }
  };

  const handleDeleteBudget = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/budgets/${deleteId}`);
      toast.success('Budget removed');
      setDeleteId(null);
      fetchBudgets(selectedMonth, selectedYear);
    } catch (err) {
      toast.error('Failed to remove budget');
    }
  };

  return (
    <AppLayout
      title="Budget Management"
      subtitle="Define monthly category ceilings and track actual spending in real-time"
      selectedMonth={selectedMonth}
      selectedYear={selectedYear}
      onPeriodChange={handlePeriodChange}
    >
      {/* 1. Header with Period & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-primaryText">
            Monthly Spending Budgets
          </h2>
          <p className="text-xs text-secondaryText mt-0.5">
            Spending calculations are computed dynamically from actual expenses in this period.
          </p>
        </div>
        <Button variant="primary" size="sm" icon={Plus} onClick={openCreateModal}>
          Create Category Budget
        </Button>
      </div>

      {/* 2. Aggregate Budget Health Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold tracking-wider text-secondaryText">
            Total Budget Limit
          </span>
          <p className="text-xl font-bold text-primaryText mt-1">
            {formatCurrency(summary.totalBudgeted, user?.currency || 'INR')}
          </p>
          <span className="text-[11px] text-secondaryText mt-1 block">
            Across {budgets.length} assigned categories
          </span>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold tracking-wider text-secondaryText">
            Actual Spent
          </span>
          <p className="text-xl font-bold text-danger mt-1">
            {formatCurrency(summary.totalSpent, user?.currency || 'INR')}
          </p>
          <span className="text-[11px] text-secondaryText mt-1 block">
            {summary.overallUsagePercentage}% of total allocated limit
          </span>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold tracking-wider text-secondaryText">
            Total Remaining
          </span>
          <p className="text-xl font-bold text-success mt-1">
            {formatCurrency(summary.totalRemaining, user?.currency || 'INR')}
          </p>
          <span className="text-[11px] text-secondaryText mt-1 block">
            Available to spend safely
          </span>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold tracking-wider text-secondaryText">
            Overall Consumption
          </span>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-xl font-bold text-primaryText">{summary.overallUsagePercentage}%</p>
            <Badge
              variant={
                summary.overallUsagePercentage >= 100
                  ? 'danger'
                  : summary.overallUsagePercentage >= 80
                  ? 'warning'
                  : 'success'
              }
              size="sm"
            >
              {summary.overallUsagePercentage >= 100
                ? 'Over Budget'
                : summary.overallUsagePercentage >= 80
                ? 'Warning'
                : 'Healthy'}
            </Badge>
          </div>
          <div className="w-full bg-elevated rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                summary.overallUsagePercentage >= 100
                  ? 'bg-danger'
                  : summary.overallUsagePercentage >= 80
                  ? 'bg-warning'
                  : 'bg-accent'
              }`}
              style={{ width: `${Math.min(100, summary.overallUsagePercentage)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3. Category Budgets Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs text-secondaryText">
          Loading monthly budget envelopes...
        </div>
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={PieChart}
          title="No budgets configured for this month"
          description="Setting category-wise limits helps prevent impulse spending and triggers automated warnings before you exceed limits."
          actionLabel="Create Budget Envelope"
          onAction={openCreateModal}
          className="my-8"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {budgets.map((b) => {
            const isOver = b.isOverBudget;
            const isWarning = b.usagePercentage >= 80 && !isOver;
            const catColor = getCategoryColor(b.category);

            return (
              <div
                key={b._id}
                className={`bg-card border rounded-xl p-5 shadow-card transition-all hover:border-border/90 flex flex-col justify-between ${
                  isOver
                    ? 'border-danger/50 bg-danger/[0.03]'
                    : isWarning
                    ? 'border-warning/50 bg-warning/[0.03]'
                    : 'border-border'
                }`}
              >
                <div>
                  {/* Card Header: Category & Status */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: catColor }}
                      />
                      <h4 className="font-semibold text-sm text-primaryText">{b.category}</h4>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isOver ? (
                        <Badge variant="danger" size="sm" dot={true}>
                          Exceeded
                        </Badge>
                      ) : isWarning ? (
                        <Badge variant="warning" size="sm" dot={true}>
                          80% Reached
                        </Badge>
                      ) : (
                        <Badge variant="success" size="sm" dot={true}>
                          On Track
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Amounts */}
                  <div className="flex items-baseline justify-between mt-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-secondaryText">Spent</span>
                      <p className="text-lg font-bold font-mono text-primaryText mt-0.5">
                        {formatCurrency(b.spent, user?.currency || 'INR')}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase tracking-wider text-secondaryText">Limit</span>
                      <p className="text-sm font-semibold text-secondaryText font-mono mt-0.5">
                        {formatCurrency(b.limit, user?.currency || 'INR')}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3.5 space-y-1">
                    <div className="w-full bg-elevated rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isOver ? 'bg-danger' : isWarning ? 'bg-warning' : 'bg-accent'
                        }`}
                        style={{ width: `${Math.min(100, b.usagePercentage)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-secondaryText">
                      <span className="font-medium">{b.usagePercentage}% utilized</span>
                      <span className={isOver ? 'text-danger font-semibold' : ''}>
                        {isOver
                          ? `Over by ${formatCurrency(b.overAmount, user?.currency || 'INR')}`
                          : `${formatCurrency(b.remaining, user?.currency || 'INR')} left`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-5 pt-3 border-t border-border/70 flex items-center justify-between text-xs text-secondaryText">
                  <span className="text-[10px]">
                    Period: {selectedMonth}/{selectedYear}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(b)}
                      className="p-1.5 text-secondaryText hover:text-accent hover:bg-elevated rounded transition-colors"
                      title="Edit Limit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(b._id)}
                      className="p-1.5 text-secondaryText hover:text-danger hover:bg-danger/10 rounded transition-colors"
                      title="Delete Budget"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Create / Edit Budget Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBudget ? `Edit ${editingBudget.category} Budget` : 'Set Category Budget'}
        subtitle={`Target period: ${selectedMonth}/${selectedYear}`}
      >
        <form onSubmit={handleSaveBudget} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-secondaryText mb-1.5">Category</label>
            {editingBudget ? (
              <input
                type="text"
                disabled
                value={formData.category}
                className="w-full px-3 py-2 bg-elevated/40 border border-border rounded-lg text-secondaryText cursor-not-allowed"
              />
            ) : (
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block font-medium text-secondaryText mb-1.5">
              Monthly Limit ({user?.currency || 'INR'})
            </label>
            <input
              type="number"
              step="1"
              min="1"
              required
              value={formData.limit}
              onChange={(e) => setFormData({ ...formData, limit: e.target.value })}
              placeholder="e.g. 10000"
              className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText font-mono focus:outline-none focus:ring-1 focus:ring-accent"
            />
            <p className="text-[11px] text-secondaryText mt-1">
              SpendWise will calculate usage automatically as you log expenses in this category.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {editingBudget ? 'Save Changes' : 'Establish Budget'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* 5. Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete Budget"
        subtitle="This action removes the assigned spending threshold"
      >
        <p className="text-xs text-secondaryText mb-5 leading-relaxed">
          Are you sure you want to remove this budget? Transactions in this category will not be deleted, but spending threshold alerts will no longer be monitored.
        </p>
        <div className="flex items-center justify-end gap-2.5">
          <Button variant="ghost" size="sm" onClick={() => setDeleteId(null)}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={handleDeleteBudget}>
            Delete Budget
          </Button>
        </div>
      </Modal>
    </AppLayout>
  );
};

export default BudgetsPage;
