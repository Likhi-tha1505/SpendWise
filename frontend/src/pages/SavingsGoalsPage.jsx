import React, { useState, useEffect } from 'react';
import {
  Target,
  Plus,
  Calendar,
  CheckCircle2,
  Clock,
  TrendingUp,
  Trash2,
  Edit2,
  Coins,
  History,
  AlertCircle,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import api from '../services/api';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SavingsGoalsPage = () => {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState({
    totalTarget: 0,
    totalSaved: 0,
    overallProgress: 0,
    completedCount: 0,
    inProgressCount: 0,
  });
  const [loading, setLoading] = useState(true);

  // Modals
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // Contribution Modal
  const [contribGoal, setContribGoal] = useState(null);
  const [contribAmount, setContribAmount] = useState('');
  const [contribNote, setContribNote] = useState('');

  // History Modal
  const [historyGoal, setHistoryGoal] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetAmount: '',
    initialSavings: '',
    deadline: '',
  });

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const res = await api.get('/goals');
      if (res.data.success) {
        setGoals(res.data.data);
        setSummary(res.data.summary);
      }
    } catch (err) {
      console.error(err);
      toast.error('Could not load savings goals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const openCreateModal = () => {
    setEditingGoal(null);
    setFormData({
      title: '',
      description: '',
      targetAmount: '',
      initialSavings: '',
      deadline: '',
    });
    setIsGoalModalOpen(true);
  };

  const openEditModal = (g) => {
    setEditingGoal(g);
    setFormData({
      title: g.title,
      description: g.description || '',
      targetAmount: g.targetAmount,
      initialSavings: g.currentAmount,
      deadline: g.deadline ? new Date(g.deadline).toISOString().split('T')[0] : '',
    });
    setIsGoalModalOpen(true);
  };

  const handleSaveGoal = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.targetAmount || !formData.deadline) {
      toast.error('Please fill in title, target amount and deadline');
      return;
    }

    try {
      if (editingGoal) {
        await api.put(`/goals/${editingGoal._id}`, {
          title: formData.title,
          description: formData.description,
          targetAmount: formData.targetAmount,
          deadline: formData.deadline,
        });
        toast.success('Savings goal updated');
      } else {
        await api.post('/goals', formData);
        toast.success('Savings goal created');
      }
      setIsGoalModalOpen(false);
      fetchGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save goal');
    }
  };

  const handleDeleteGoal = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/goals/${deleteId}`);
      toast.success('Goal removed');
      setDeleteId(null);
      fetchGoals();
    } catch (err) {
      toast.error('Failed to delete goal');
    }
  };

  const handleAddContribution = async (e) => {
    e.preventDefault();
    const amount = Number(contribAmount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid contribution amount');
      return;
    }

    if (amount > contribGoal.remainingAmount && contribGoal.remainingAmount > 0) {
      toast.error(
        `Contribution exceeds remaining required amount (${formatCurrency(
          contribGoal.remainingAmount,
          user?.currency || 'INR'
        )})`
      );
      return;
    }

    try {
      const res = await api.post(`/goals/${contribGoal._id}/contribute`, {
        amount,
        note: contribNote || 'Savings deposit',
      });
      toast.success(res.data.message);
      setContribGoal(null);
      setContribAmount('');
      setContribNote('');
      fetchGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add contribution');
    }
  };

  return (
    <AppLayout
      title="Savings Goals & Reserves"
      subtitle="Define financial milestones, record contributions and track progress"
    >
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-primaryText">
            Personal Savings Milestones
          </h2>
          <p className="text-xs text-secondaryText mt-0.5">
            Keep track of targeted emergency funds, asset purchases and personal goals.
          </p>
        </div>
        <Button variant="primary" size="sm" icon={Plus} onClick={openCreateModal}>
          Create Savings Goal
        </Button>
      </div>

      {/* 2. Top Summary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold text-secondaryText">Total Target Volume</span>
          <p className="text-xl font-bold text-primaryText font-mono mt-1">
            {formatCurrency(summary.totalTarget, user?.currency || 'INR')}
          </p>
          <span className="text-[11px] text-secondaryText mt-1 block">
            Across {goals.length} target initiatives
          </span>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold text-secondaryText">Total Amount Saved</span>
          <p className="text-xl font-bold text-success font-mono mt-1">
            {formatCurrency(summary.totalSaved, user?.currency || 'INR')}
          </p>
          <span className="text-[11px] text-secondaryText mt-1 block">
            Verified accumulated reserves
          </span>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold text-secondaryText">Overall Completion</span>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-xl font-bold text-accent font-mono">{summary.overallProgress}%</p>
            <span className="text-xs text-secondaryText">funded</span>
          </div>
          <div className="w-full bg-elevated rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${Math.min(100, summary.overallProgress)}%` }}
            />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold text-secondaryText">Goal Status</span>
          <div className="flex items-center gap-3 mt-1.5">
            <div className="flex items-center gap-1.5 text-xs text-success font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>{summary.completedCount} Completed</span>
            </div>
            <span className="text-border">|</span>
            <div className="flex items-center gap-1.5 text-xs text-secondaryText font-medium">
              <Clock className="w-4 h-4 text-accent" />
              <span>{summary.inProgressCount} Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Goals Cards Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs text-secondaryText">
          Loading savings milestones...
        </div>
      ) : goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No savings goals established yet"
          description="Create savings targets for emergency reserves, investments, equipment, travel or education to track steady progress."
          actionLabel="Establish First Goal"
          onAction={openCreateModal}
          className="my-8"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {goals.map((g) => {
            const isCompleted = g.status === 'completed';
            const isOverdue = g.isOverdue;

            return (
              <div
                key={g._id}
                className={`bg-card border rounded-xl p-5 shadow-card transition-all hover:border-border/90 flex flex-col justify-between ${
                  isCompleted
                    ? 'border-success/40 bg-success/[0.02]'
                    : isOverdue
                    ? 'border-danger/40 bg-danger/[0.02]'
                    : 'border-border'
                }`}
              >
                <div>
                  {/* Top Bar: Title & Status Badge */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h4 className="font-bold text-sm text-primaryText leading-snug">{g.title}</h4>
                      {g.description && (
                        <p className="text-[11px] text-secondaryText line-clamp-2 mt-1 leading-relaxed">
                          {g.description}
                        </p>
                      )}
                    </div>
                    {isCompleted ? (
                      <Badge variant="success" size="sm" dot={true}>
                        Completed
                      </Badge>
                    ) : isOverdue ? (
                      <Badge variant="danger" size="sm" dot={true}>
                        Overdue
                      </Badge>
                    ) : (
                      <Badge variant="primary" size="sm">
                        In Progress
                      </Badge>
                    )}
                  </div>

                  {/* Amounts */}
                  <div className="flex items-baseline justify-between mt-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-secondaryText">Current Saved</span>
                      <p className="text-lg font-bold font-mono text-primaryText mt-0.5">
                        {formatCurrency(g.currentAmount, user?.currency || 'INR')}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase tracking-wider text-secondaryText">Target</span>
                      <p className="text-sm font-semibold font-mono text-secondaryText mt-0.5">
                        {formatCurrency(g.targetAmount, user?.currency || 'INR')}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3.5 space-y-1">
                    <div className="w-full bg-elevated rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCompleted ? 'bg-success' : 'bg-accent'
                        }`}
                        style={{ width: `${g.percentage}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-secondaryText">
                      <span className="font-semibold text-primaryText">{g.percentage}% achieved</span>
                      <span>
                        {isCompleted
                          ? 'Target reached!'
                          : `${formatCurrency(g.remainingAmount, user?.currency || 'INR')} to go`}
                      </span>
                    </div>
                  </div>

                  {/* Deadline & Contributions Info */}
                  <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-[11px] text-secondaryText">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-secondaryText" />
                      <span>Due: {formatDate(g.deadline, 'standard')}</span>
                    </div>
                    {!isCompleted && (
                      <span className={g.daysRemaining <= 14 ? 'text-warning font-medium' : ''}>
                        {g.daysRemaining > 0 ? `${g.daysRemaining} days left` : 'Past deadline'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Action Strip */}
                <div className="mt-5 pt-3 border-t border-border/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {!isCompleted && (
                      <Button
                        variant="primary"
                        size="xs"
                        icon={Coins}
                        onClick={() => {
                          setContribGoal(g);
                          setContribAmount('');
                          setContribNote('');
                        }}
                      >
                        Contribute
                      </Button>
                    )}
                    {g.contributions?.length > 0 && (
                      <Button
                        variant="ghost"
                        size="xs"
                        icon={History}
                        onClick={() => setHistoryGoal(g)}
                      >
                        Ledger ({g.contributions.length})
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(g)}
                      className="p-1.5 text-secondaryText hover:text-accent hover:bg-elevated rounded transition-colors"
                      title="Edit Goal"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(g._id)}
                      className="p-1.5 text-secondaryText hover:text-danger hover:bg-danger/10 rounded transition-colors"
                      title="Delete Goal"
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

      {/* 4. Create / Edit Goal Modal */}
      <Modal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        title={editingGoal ? 'Edit Savings Goal' : 'Create New Savings Goal'}
        subtitle="Set a dedicated financial target with deadlines"
      >
        <form onSubmit={handleSaveGoal} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-secondaryText mb-1.5">Goal Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Emergency Fund (6 Months), Laptop Upgrade"
              className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div>
            <label className="block font-medium text-secondaryText mb-1.5">Description (Optional)</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Rationale, target fund details, or milestone note..."
              className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-secondaryText mb-1.5">
                Target Amount ({user?.currency || 'INR'})
              </label>
              <input
                type="number"
                min="1"
                step="1"
                required
                value={formData.targetAmount}
                onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                placeholder="100000"
                className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText font-mono focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>

            {!editingGoal && (
              <div>
                <label className="block font-medium text-secondaryText mb-1.5">
                  Initial Deposit ({user?.currency || 'INR'})
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={formData.initialSavings}
                  onChange={(e) => setFormData({ ...formData, initialSavings: e.target.value })}
                  placeholder="0"
                  className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText font-mono focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block font-medium text-secondaryText mb-1.5">Target Deadline</label>
            <input
              type="date"
              required
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <Button variant="ghost" size="sm" onClick={() => setIsGoalModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {editingGoal ? 'Save Changes' : 'Establish Goal'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* 5. Add Contribution Modal */}
      <Modal
        isOpen={!!contribGoal}
        onClose={() => setContribGoal(null)}
        title={`Add Savings Contribution`}
        subtitle={contribGoal ? `Target: "${contribGoal.title}"` : ''}
      >
        <form onSubmit={handleAddContribution} className="space-y-4 text-xs">
          <div className="p-3 rounded-lg bg-elevated/40 border border-border text-secondaryText flex items-center justify-between">
            <span>Remaining required:</span>
            <span className="font-bold text-primaryText font-mono">
              {contribGoal && formatCurrency(contribGoal.remainingAmount, user?.currency || 'INR')}
            </span>
          </div>

          <div>
            <label className="block font-medium text-secondaryText mb-1.5">
              Contribution Amount ({user?.currency || 'INR'})
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max={contribGoal?.remainingAmount || undefined}
              required
              value={contribAmount}
              onChange={(e) => setContribAmount(e.target.value)}
              placeholder="e.g. 5000"
              className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText font-mono focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div>
            <label className="block font-medium text-secondaryText mb-1.5">Contribution Note</label>
            <input
              type="text"
              value={contribNote}
              onChange={(e) => setContribNote(e.target.value)}
              placeholder="e.g. Monthly salary transfer, freelance bonus"
              className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <Button variant="ghost" size="sm" onClick={() => setContribGoal(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Confirm Contribution
            </Button>
          </div>
        </form>
      </Modal>

      {/* 6. Contribution History Ledger Modal */}
      <Modal
        isOpen={!!historyGoal}
        onClose={() => setHistoryGoal(null)}
        title={`Contribution History`}
        subtitle={historyGoal?.title}
        maxWidth="max-w-lg"
      >
        <div className="space-y-3 text-xs">
          <div className="max-h-60 overflow-y-auto divide-y divide-border/60">
            {historyGoal?.contributions?.length === 0 ? (
              <p className="text-secondaryText text-center py-4">No recorded deposits yet.</p>
            ) : (
              historyGoal?.contributions?.map((c, i) => (
                <div key={i} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-primaryText">{c.note || 'Savings Deposit'}</p>
                    <p className="text-[10px] text-secondaryText mt-0.5">{formatDate(c.date, 'standard')}</p>
                  </div>
                  <span className="font-bold font-mono text-success">
                    +{formatCurrency(c.amount, user?.currency || 'INR')}
                  </span>
                </div>
              ))
            )}
          </div>
          <div className="flex justify-end pt-3 border-t border-border">
            <Button variant="secondary" size="sm" onClick={() => setHistoryGoal(null)}>
              Close Ledger
            </Button>
          </div>
        </div>
      </Modal>

      {/* 7. Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete Savings Goal"
        subtitle="This action cannot be undone"
      >
        <p className="text-xs text-secondaryText mb-5 leading-relaxed">
          Are you sure you want to permanently delete this goal? All contribution history for this goal will be removed.
        </p>
        <div className="flex items-center justify-end gap-2.5">
          <Button variant="ghost" size="sm" onClick={() => setDeleteId(null)}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={handleDeleteGoal}>
            Delete Goal
          </Button>
        </div>
      </Modal>
    </AppLayout>
  );
};

export default SavingsGoalsPage;
