import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  Trash2,
  Edit2,
  Calendar,
  Download,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import api from '../services/api';
import { formatCurrency, formatDate, getCategoryColor } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Allowance',
  'Scholarship',
  'Investment income',
  'Other income',
];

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

const TransactionsPage = () => {
  const { user } = useAuth();
  const location = useLocation();

  // State
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, netFlow: 0 });

  // Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
    description: '',
    isRecurring: false,
  });

  // Check URL query for action=new
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'new') {
      openAddModal();
    }
  }, [location.search]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: 25,
        type: typeFilter,
        category: categoryFilter,
        sortBy,
        sortOrder,
      });

      if (search.trim()) params.append('search', search.trim());
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const res = await api.get(`/transactions?${params.toString()}`);
      if (res.data.success) {
        setTransactions(res.data.data);
        setSummary(res.data.summary);
        setTotalPages(res.data.totalPages);
        setTotalCount(res.data.totalCount);
      }
    } catch (err) {
      console.error('Error fetching transactions:', err);
      toast.error('Could not load transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [search, typeFilter, categoryFilter, startDate, endDate, sortBy, sortOrder, page]);

  const openAddModal = () => {
    setEditingTx(null);
    setFormData({
      title: '',
      amount: '',
      type: 'expense',
      category: 'Food',
      date: new Date().toISOString().split('T')[0],
      description: '',
      isRecurring: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTx(tx);
    setFormData({
      title: tx.title,
      amount: tx.amount,
      type: tx.type,
      category: tx.category,
      date: new Date(tx.date).toISOString().split('T')[0],
      description: tx.description || '',
      isRecurring: tx.isRecurring || false,
    });
    setIsModalOpen(true);
  };

  const handleTypeChange = (newType) => {
    setFormData((prev) => ({
      ...prev,
      type: newType,
      category: newType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
    }));
  };

  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error('Please enter a title');
      return;
    }
    if (!formData.amount || Number(formData.amount) <= 0) {
      toast.error('Please enter a valid amount greater than 0');
      return;
    }

    try {
      if (editingTx) {
        await api.put(`/transactions/${editingTx._id}`, formData);
        toast.success('Transaction updated');
      } else {
        await api.post('/transactions', formData);
        toast.success('Transaction added');
      }
      setIsModalOpen(false);
      fetchTransactions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save transaction');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/transactions/${deleteId}`);
      toast.success('Transaction deleted');
      setDeleteId(null);
      fetchTransactions();
    } catch (err) {
      toast.error('Failed to delete transaction');
    }
  };

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast.error('No transactions to export');
      return;
    }

    const headers = ['Date', 'Title', 'Type', 'Category', 'Amount', 'Description'];
    const rows = transactions.map((t) => [
      formatDate(t.date, 'standard'),
      `"${t.title.replace(/"/g, '""')}"`,
      t.type,
      t.category,
      t.amount,
      `"${(t.description || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SpendWise_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV Export downloaded');
  };

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setStartDate('');
    setEndDate('');
    setSortBy('date');
    setSortOrder('desc');
    setPage(1);
  };

  const hasActiveFilters =
    search || typeFilter !== 'all' || categoryFilter !== 'all' || startDate || endDate;

  return (
    <AppLayout
      title="Transaction Ledger"
      subtitle="Record, search, filter and audit all your incoming and outgoing funds"
    >
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-primaryText">
            All Transactions
          </h2>
          <p className="text-xs text-secondaryText mt-0.5">
            Showing {totalCount} records matching active filters.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" icon={Download} onClick={handleExportCSV}>
            Export CSV
          </Button>
          <Button variant="primary" size="sm" icon={Plus} onClick={openAddModal}>
            Add Transaction
          </Button>
        </div>
      </div>

      {/* 2. Filter Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div className="bg-card border border-border rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-semibold text-secondaryText">Filtered Income</p>
            <p className="text-base font-bold text-success mt-0.5">
              +{formatCurrency(summary.totalIncome, user?.currency || 'INR')}
            </p>
          </div>
          <Badge variant="success" size="sm">Inflow</Badge>
        </div>
        <div className="bg-card border border-border rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-semibold text-secondaryText">Filtered Expenses</p>
            <p className="text-base font-bold text-danger mt-0.5">
              -{formatCurrency(summary.totalExpense, user?.currency || 'INR')}
            </p>
          </div>
          <Badge variant="danger" size="sm">Outflow</Badge>
        </div>
        <div className="bg-card border border-border rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-semibold text-secondaryText">Net Flow</p>
            <p className={`text-base font-bold mt-0.5 ${summary.netFlow >= 0 ? 'text-primaryText' : 'text-danger'}`}>
              {summary.netFlow >= 0 ? '+' : ''}{formatCurrency(summary.netFlow, user?.currency || 'INR')}
            </p>
          </div>
          <Badge variant={summary.netFlow >= 0 ? 'primary' : 'warning'} size="sm">
            {summary.netFlow >= 0 ? 'Surplus' : 'Deficit'}
          </Badge>
        </div>
      </div>

      {/* 3. Search and Filter Bar */}
      <div className="bg-card border border-border rounded-xl p-4 mb-6 shadow-card space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-secondaryText" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or description..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-elevated border border-border rounded-lg text-primaryText placeholder-secondaryText/50 focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setCategoryFilter('all');
              }}
              className="w-full px-3 py-2 text-xs bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
            >
              <option value="all">All Categories</option>
              {typeFilter !== 'income' &&
                EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c} (Expense)
                  </option>
                ))}
              {typeFilter !== 'expense' &&
                INCOME_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c} (Income)
                  </option>
                ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [by, ord] = e.target.value.split('-');
                setSortBy(by);
                setSortOrder(ord);
              }}
              className="w-full px-3 py-2 text-xs bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
            >
              <option value="date-desc">Newest Date First</option>
              <option value="date-asc">Oldest Date First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
              <option value="title-asc">Title (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Date Range Sub-row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-secondaryText text-[11px] font-medium">Date Range:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-elevated border border-border text-primaryText rounded px-2 py-1 text-xs focus:outline-none"
            />
            <span className="text-secondaryText">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-elevated border border-border text-primaryText rounded px-2 py-1 text-xs focus:outline-none"
            />
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-[11px] text-accent hover:underline font-medium ml-auto"
            >
              <X className="w-3.5 h-3.5" />
              Reset All Filters
            </button>
          )}
        </div>
      </div>

      {/* 4. Transactions Table */}
      <Card noPadding={true}>
        {loading ? (
          <div className="p-12 text-center text-xs text-secondaryText">
            Loading transaction records...
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={FileSpreadsheet}
              title="No transactions found"
              description={
                hasActiveFilters
                  ? 'No records match your active search and filter criteria. Try clearing filters.'
                  : 'You have not added any transactions yet. Record your first income or expense.'
              }
              actionLabel={hasActiveFilters ? 'Clear Filters' : 'Add Transaction'}
              onAction={hasActiveFilters ? clearFilters : openAddModal}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/80 text-secondaryText bg-elevated/20">
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Title & Note</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Type</th>
                  <th className="py-3 px-4 font-semibold text-right">Amount</th>
                  <th className="py-3 px-4 font-semibold text-center w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {transactions.map((t) => {
                  const isIncome = t.type === 'income';
                  return (
                    <tr key={t._id} className="hover:bg-elevated/30 transition-colors">
                      <td className="py-3 px-4 text-secondaryText whitespace-nowrap">
                        {formatDate(t.date, 'standard')}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-primaryText truncate max-w-[200px] sm:max-w-[280px]">
                          {t.title}
                        </p>
                        {t.description && (
                          <p className="text-[11px] text-secondaryText truncate max-w-[200px] sm:max-w-[280px] mt-0.5">
                            {t.description}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium"
                          style={{
                            backgroundColor: `${getCategoryColor(t.category)}18`,
                            color: getCategoryColor(t.category),
                          }}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: getCategoryColor(t.category) }}
                          />
                          {t.category}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={isIncome ? 'success' : 'danger'} size="sm">
                          {isIncome ? 'Income' : 'Expense'}
                        </Badge>
                      </td>
                      <td className={`py-3 px-4 text-right font-bold font-mono text-sm ${isIncome ? 'text-success' : 'text-danger'}`}>
                        {isIncome ? '+' : '-'}{formatCurrency(t.amount, user?.currency || 'INR')}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openEditModal(t)}
                            className="p-1.5 text-secondaryText hover:text-accent hover:bg-elevated rounded transition-colors"
                            title="Edit Transaction"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteId(t._id)}
                            className="p-1.5 text-secondaryText hover:text-danger hover:bg-danger/10 rounded transition-colors"
                            title="Delete Transaction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination bar */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-border flex items-center justify-between text-xs text-secondaryText">
            <span>
              Page {page} of {totalPages} ({totalCount} items)
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="xs"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="xs"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* 5. Add / Edit Transaction Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTx ? 'Edit Transaction' : 'Record New Transaction'}
        subtitle="Manage your personal cash flow record"
      >
        <form onSubmit={handleSaveTransaction} className="space-y-4 text-xs">
          {/* Type Toggle */}
          <div>
            <label className="block font-medium text-secondaryText mb-1.5">Type</label>
            <div className="flex rounded-lg bg-elevated p-1 border border-border">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`flex-1 py-1.5 rounded-md font-semibold transition-all ${
                  formData.type === 'expense'
                    ? 'bg-danger text-white shadow-sm'
                    : 'text-secondaryText hover:text-primaryText'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`flex-1 py-1.5 rounded-md font-semibold transition-all ${
                  formData.type === 'income'
                    ? 'bg-success text-white shadow-sm'
                    : 'text-secondaryText hover:text-primaryText'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block font-medium text-secondaryText mb-1.5">Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Monthly Rent, Grocery Restock, Client Payout"
              className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          {/* Amount & Date Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-secondaryText mb-1.5">
                Amount ({user?.currency || 'INR'})
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0.00"
                className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText font-mono focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block font-medium text-secondaryText mb-1.5">Date</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block font-medium text-secondaryText mb-1.5">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
            >
              {(formData.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block font-medium text-secondaryText mb-1.5">Description (Optional)</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Additional details, invoice number, or vendor note..."
              className="w-full px-3 py-2 bg-elevated border border-border rounded-lg text-primaryText focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {editingTx ? 'Save Changes' : 'Record Transaction'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* 6. Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete Transaction"
        subtitle="This action cannot be undone"
      >
        <p className="text-xs text-secondaryText mb-5 leading-relaxed">
          Are you sure you want to permanently delete this transaction? All associated monthly budgets and analytics will update automatically.
        </p>
        <div className="flex items-center justify-end gap-2.5">
          <Button variant="ghost" size="sm" onClick={() => setDeleteId(null)}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete}>
            Delete Permanently
          </Button>
        </div>
      </Modal>
    </AppLayout>
  );
};

export default TransactionsPage;
