import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart,
  Lightbulb,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Info,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import CategoryDonutChart from '../components/charts/CategoryDonutChart';
import SpendingTrendChart from '../components/charts/SpendingTrendChart';
import api from '../services/api';
import { formatCurrency, getCategoryColor } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';

const AnalyticsPage = () => {
  const { user } = useAuth();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async (m, y) => {
    setLoading(true);
    try {
      const res = await api.get(`/analytics?month=${m}&year=${y}`);
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear]);

  const handlePeriodChange = (m, y) => {
    setSelectedMonth(m);
    setSelectedYear(y);
  };

  const metrics = data?.metrics || {
    currentIncome: 0,
    currentExpense: 0,
    currentNetSavings: 0,
    currentSavingsRate: 0,
    prevIncome: 0,
    prevExpense: 0,
    prevNetSavings: 0,
    expenseDeltaPercent: 0,
    incomeDeltaPercent: 0,
  };

  const getInsightIcon = (type) => {
    switch (type) {
      case 'positive':
        return <CheckCircle2 className="w-4 h-4 text-success" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'danger':
        return <AlertTriangle className="w-4 h-4 text-danger" />;
      default:
        return <Sparkles className="w-4 h-4 text-accent" />;
    }
  };

  return (
    <AppLayout
      title="Financial Analytics & Insights"
      subtitle="Data-driven evaluation of income, spending patterns and savings performance"
      selectedMonth={selectedMonth}
      selectedYear={selectedYear}
      onPeriodChange={handlePeriodChange}
    >
      {/* 1. Header Toolbar */}
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-primaryText">
          Performance Analytics
        </h2>
        <p className="text-xs text-secondaryText mt-0.5">
          Calculated strictly from your verified financial ledger. Zero invented metrics.
        </p>
      </div>

      {/* 2. Key MoM Performance Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold text-secondaryText">Monthly Cash Inflow</span>
          <p className="text-xl font-bold text-success font-mono mt-1">
            {formatCurrency(metrics.currentIncome, user?.currency || 'INR')}
          </p>
          <div className="flex items-center gap-1 text-[11px] mt-2">
            <span
              className={`font-semibold flex items-center ${
                metrics.incomeDeltaPercent >= 0 ? 'text-success' : 'text-danger'
              }`}
            >
              {metrics.incomeDeltaPercent >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {Math.abs(metrics.incomeDeltaPercent)}%
            </span>
            <span className="text-secondaryText">vs last month ({formatCurrency(metrics.prevIncome, user?.currency || 'INR')})</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold text-secondaryText">Monthly Cash Outflow</span>
          <p className="text-xl font-bold text-danger font-mono mt-1">
            {formatCurrency(metrics.currentExpense, user?.currency || 'INR')}
          </p>
          <div className="flex items-center gap-1 text-[11px] mt-2">
            <span
              className={`font-semibold flex items-center ${
                metrics.expenseDeltaPercent <= 0 ? 'text-success' : 'text-danger'
              }`}
            >
              {metrics.expenseDeltaPercent >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {Math.abs(metrics.expenseDeltaPercent)}%
            </span>
            <span className="text-secondaryText">vs last month ({formatCurrency(metrics.prevExpense, user?.currency || 'INR')})</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold text-secondaryText">Net Retained Savings</span>
          <p className={`text-xl font-bold font-mono mt-1 ${metrics.currentNetSavings >= 0 ? 'text-primaryText' : 'text-danger'}`}>
            {formatCurrency(metrics.currentNetSavings, user?.currency || 'INR')}
          </p>
          <p className="text-[11px] text-secondaryText mt-2">
            Previous month: {formatCurrency(metrics.prevNetSavings, user?.currency || 'INR')}
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <span className="text-[10px] uppercase font-semibold text-secondaryText">Current Savings Rate</span>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-xl font-bold text-accent font-mono">{metrics.currentSavingsRate}%</p>
            <span className="text-[10px] text-secondaryText">of gross income</span>
          </div>
          <div className="w-full bg-elevated rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                metrics.currentSavingsRate >= 20 ? 'bg-success' : 'bg-warning'
              }`}
              style={{ width: `${Math.min(100, metrics.currentSavingsRate)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3. Automated Financial Insights Cards */}
      <div className="mb-6">
        <h3 className="text-xs uppercase tracking-wider font-semibold text-secondaryText mb-3 flex items-center gap-2">
          <Lightbulb className="w-3.5 h-3.5 text-accent" />
          Automated Financial Observations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {data?.insights?.length === 0 ? (
            <div className="col-span-full p-4 rounded-xl bg-card border border-border text-xs text-secondaryText">
              Record more transactions across categories to unlock automated financial insights.
            </div>
          ) : (
            data?.insights?.map((ins, idx) => (
              <div
                key={idx}
                className="bg-card border border-border rounded-xl p-4 shadow-card flex flex-col justify-between hover:border-border/90 transition-all"
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    {getInsightIcon(ins.type)}
                    <h4 className="text-xs font-bold text-primaryText">{ins.title}</h4>
                  </div>
                  <p className="text-[11px] text-secondaryText leading-relaxed">
                    {ins.description}
                  </p>
                </div>
                {ins.category && (
                  <div className="mt-3 pt-2 border-t border-border/60">
                    <span className="text-[10px] text-accent font-medium">
                      Category: {ins.category}
                    </span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* 4. Spending Trends (Weekly Curve) & Category Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <Card
            title="Weekly Spending Velocity"
            subtitle="Weekly expense trajectory in the selected month"
          >
            <SpendingTrendChart
              data={data?.weeklyData || []}
              currency={user?.currency || 'INR'}
              height={250}
            />
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card
            title="Category Expense Distribution"
            subtitle="Percentage share of monthly expenditure"
          >
            <CategoryDonutChart
              data={data?.categoryExpenses || []}
              currency={user?.currency || 'INR'}
              height={250}
            />
          </Card>
        </div>
      </div>

      {/* 5. Six-Month Trend Bar Chart */}
      <div className="mb-6">
        <Card
          title="6-Month Multi-Period Inflow vs Outflow"
          subtitle="Long-term tracking of overall cash stability"
        >
          <IncomeExpenseChart
            data={data?.monthlyTrends || []}
            currency={user?.currency || 'INR'}
            height={300}
          />
        </Card>
      </div>

      {/* 6. Itemized Category Expense Ranking Table */}
      <Card
        title="Category Spend Breakdown Table"
        subtitle="Ranked from highest to lowest consumption"
        noPadding={true}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/80 text-secondaryText bg-elevated/20">
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold text-center">Share of Expenses</th>
                <th className="py-3 px-4 font-semibold text-right">Total Amount Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {data?.categoryExpenses?.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-secondaryText">
                    No expense records found for this period.
                  </td>
                </tr>
              ) : (
                data?.categoryExpenses?.map((c) => (
                  <tr key={c.category} className="hover:bg-elevated/30 transition-colors">
                    <td className="py-3 px-4 font-medium text-primaryText flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: getCategoryColor(c.category) }}
                      />
                      {c.category}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-mono text-accent font-semibold">{c.percentage}%</span>
                    </td>
                    <td className="py-3 px-4 text-right font-bold font-mono text-danger">
                      {formatCurrency(c.amount, user?.currency || 'INR')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </AppLayout>
  );
};

export default AnalyticsPage;
