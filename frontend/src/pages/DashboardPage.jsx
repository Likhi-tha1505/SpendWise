import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  PiggyBank,
  Plus,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Target,
  Clock,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import StatCard from '../components/common/StatCard';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import CategoryDonutChart from '../components/charts/CategoryDonutChart';
import EmptyState from '../components/common/EmptyState';
import api from '../services/api';
import { formatCurrency, formatDate, getCategoryColor } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';

const DashboardPage = () => {
  const { user } = useAuth();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  const fetchDashboardData = async (m, y) => {
    setLoading(true);
    try {
      const res = await api.get(`/dashboard?month=${m}&year=${y}`);
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear]);

  const handlePeriodChange = (m, y) => {
    setSelectedMonth(m);
    setSelectedYear(y);
  };

  const metrics = data?.metrics || {
    totalBalance: 0,
    totalIncome: 0,
    totalExpenses: 0,
    totalSavings: 0,
    changes: {
      incomeChangePercent: 0,
      expenseChangePercent: 0,
      savingsChangePercent: 0,
    },
  };

  return (
    <AppLayout
      title="Financial Overview"
      subtitle="Comprehensive summary of your cash flow, budgets and savings"
      selectedMonth={selectedMonth}
      selectedYear={selectedYear}
      onPeriodChange={handlePeriodChange}
    >
      {/* 1. Quick Welcome & Action Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-primaryText">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}
          </h2>
          <p className="text-xs text-secondaryText mt-0.5">
            Here is your financial performance summary for this cycle.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/transactions?action=new">
            <Button variant="primary" size="sm" icon={Plus}>
              Record Transaction
            </Button>
          </Link>
          <Link to="/reports">
            <Button variant="secondary" size="sm">
              Generate Report
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Four Main Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Net Cash Flow (Balance)"
          amount={metrics.totalBalance}
          changePercent={metrics.changes.savingsChangePercent}
          changeLabel="vs last month"
          icon={Wallet}
          variant="accent"
          currency={user?.currency || 'INR'}
        />
        <StatCard
          title="Total Income"
          amount={metrics.totalIncome}
          changePercent={metrics.changes.incomeChangePercent}
          changeLabel="vs last month"
          icon={ArrowUpRight}
          variant="success"
          currency={user?.currency || 'INR'}
        />
        <StatCard
          title="Total Expenses"
          amount={metrics.totalExpenses}
          changePercent={metrics.changes.expenseChangePercent}
          changeLabel="vs last month"
          icon={ArrowDownRight}
          variant="danger"
          invertDeltaColor={true} // lower expense is good
          currency={user?.currency || 'INR'}
        />
        <StatCard
          title="Net Savings"
          amount={metrics.totalSavings}
          changePercent={metrics.changes.savingsChangePercent}
          changeLabel="vs last month"
          icon={PiggyBank}
          variant="neutral"
          currency={user?.currency || 'INR'}
        />
      </div>

      {/* 3. Primary Charts Section (Income vs Expense + Category Donut) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Income vs Expense Bar Chart */}
        <div className="lg:col-span-2">
          <Card
            title="Income vs Expenses (6-Month History)"
            subtitle="Monthly comparison of overall inflow vs expenditure"
            action={
              <Link to="/analytics" className="text-xs text-accent hover:underline font-medium">
                Deep Dive &rarr;
              </Link>
            }
          >
            <IncomeExpenseChart
              data={data?.trendChart || []}
              currency={user?.currency || 'INR'}
              height={290}
            />
          </Card>
        </div>

        {/* Expense Category Breakdown Donut */}
        <div className="lg:col-span-1">
          <Card
            title="Expense Breakdown"
            subtitle="Category-wise expenditure this month"
            action={
              <span className="text-[11px] text-secondaryText font-mono">
                {data?.categoryBreakdown?.length || 0} categories
              </span>
            }
          >
            <CategoryDonutChart
              data={data?.categoryBreakdown || []}
              currency={user?.currency || 'INR'}
              height={250}
            />
          </Card>
        </div>
      </div>

      {/* 4. Bottom Grid: Recent Transactions + Budget & Savings Glances */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions Table */}
        <div className="lg:col-span-2">
          <Card
            title="Recent Transactions"
            subtitle="Latest financial records added to your account"
            action={
              <Link to="/transactions" className="text-xs text-accent hover:underline font-medium flex items-center gap-1">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
            noPadding={true}
          >
            {data?.recentTransactions?.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={Clock}
                  title="No transactions yet"
                  description="Start by adding your first income or expense transaction."
                  actionLabel="Add Transaction"
                  onAction={() => {}}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border/80 text-secondaryText bg-elevated/20">
                      <th className="py-3 px-4 font-semibold">Title</th>
                      <th className="py-3 px-4 font-semibold">Category</th>
                      <th className="py-3 px-4 font-semibold">Date</th>
                      <th className="py-3 px-4 font-semibold text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {data?.recentTransactions?.map((tx) => {
                      const isIncome = tx.type === 'income';
                      return (
                        <tr key={tx._id} className="hover:bg-elevated/30 transition-colors">
                          <td className="py-3 px-4">
                            <p className="font-medium text-primaryText truncate max-w-[180px] sm:max-w-[240px]">
                              {tx.title}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium"
                              style={{
                                backgroundColor: `${getCategoryColor(tx.category)}18`,
                                color: getCategoryColor(tx.category),
                              }}
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: getCategoryColor(tx.category) }}
                              />
                              {tx.category}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-secondaryText">
                            {formatDate(tx.date, 'short')}
                          </td>
                          <td className={`py-3 px-4 text-right font-semibold font-mono ${isIncome ? 'text-success' : 'text-danger'}`}>
                            {isIncome ? '+' : '-'}{formatCurrency(tx.amount, user?.currency || 'INR')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Budgets & Savings Overview */}
        <div className="space-y-6">
          {/* Budget Overview Glance */}
          <Card
            title="Budget Utilization"
            subtitle="Spending against category limits"
            action={
              <Link to="/budgets" className="text-xs text-accent hover:underline font-medium">
                Manage &rarr;
              </Link>
            }
          >
            {data?.budgetOverview?.length === 0 ? (
              <p className="text-xs text-secondaryText py-2">
                No active budgets configured for this month.{' '}
                <Link to="/budgets" className="text-accent underline">Set one now</Link>.
              </p>
            ) : (
              <div className="space-y-3.5">
                {data?.budgetOverview?.slice(0, 4).map((b) => {
                  const isOver = b.isOverBudget;
                  const isWarning = b.usagePercentage >= 80 && !isOver;

                  return (
                    <div key={b._id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-primaryText">{b.category}</span>
                        <span className="text-secondaryText font-mono">
                          {formatCurrency(b.spent, user?.currency || 'INR')} / {formatCurrency(b.limit, user?.currency || 'INR')}
                        </span>
                      </div>
                      <div className="w-full bg-elevated rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isOver ? 'bg-danger' : isWarning ? 'bg-warning' : 'bg-accent'
                          }`}
                          style={{ width: `${Math.min(100, b.usagePercentage)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-secondaryText">
                        <span>{b.usagePercentage}% used</span>
                        <span>
                          {isOver
                            ? `Over by ${formatCurrency(b.spent - b.limit, user?.currency || 'INR')}`
                            : `${formatCurrency(b.remaining, user?.currency || 'INR')} remaining`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Savings Goals Snapshot */}
          <Card
            title="Savings Goals"
            subtitle="Progress toward financial targets"
            action={
              <Link to="/goals" className="text-xs text-accent hover:underline font-medium">
                Goals &rarr;
              </Link>
            }
          >
            {data?.goalsOverview?.length === 0 ? (
              <p className="text-xs text-secondaryText py-2">
                No savings goals created yet.{' '}
                <Link to="/goals" className="text-accent underline">Create a goal</Link>.
              </p>
            ) : (
              <div className="space-y-3">
                {data?.goalsOverview?.map((g) => (
                  <div key={g._id} className="p-2.5 rounded-lg bg-elevated/40 border border-border/70 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-primaryText truncate max-w-[150px]">{g.title}</span>
                      <span className={`text-[10px] font-bold ${g.status === 'completed' ? 'text-success' : 'text-accent'}`}>
                        {g.percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-elevated rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${g.status === 'completed' ? 'bg-success' : 'bg-secondary'}`}
                        style={{ width: `${g.percentage}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-secondaryText">
                      <span>{formatCurrency(g.currentAmount, user?.currency || 'INR')} saved</span>
                      <span>Target: {formatCurrency(g.targetAmount, user?.currency || 'INR')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

export default DashboardPage;
