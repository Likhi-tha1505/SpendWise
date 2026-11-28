import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Calendar,
  Filter,
  CheckCircle2,
  Printer,
  FileCheck,
  TrendingUp,
  Receipt,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import api from '../services/api';
import { formatCurrency, formatDate, getCategoryColor } from '../utils/formatters';
import { generateFinancialReportPDF } from '../utils/pdfGenerator';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const ReportsPage = () => {
  const { user } = useAuth();
  const [reportType, setReportType] = useState('monthly'); // 'monthly' | 'custom'

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfGenerating, setPdfGenerating] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      let url = `/reports/monthly?reportType=${reportType}`;
      if (reportType === 'monthly') {
        url += `&month=${selectedMonth}&year=${selectedYear}`;
      } else {
        url += `&startDate=${startDate}&endDate=${endDate}`;
      }

      const res = await api.get(url);
      if (res.data.success) {
        setReportData(res.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate report statement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [reportType, selectedMonth, selectedYear]);

  const handleApplyCustomRange = (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      toast.error('Please specify both start and end date');
      return;
    }
    fetchReport();
  };

  const handleExportPDF = () => {
    if (!reportData) {
      toast.error('No report data to export');
      return;
    }
    setPdfGenerating(true);
    try {
      generateFinancialReportPDF(reportData);
      toast.success('Financial Statement PDF generated');
    } catch (err) {
      console.error(err);
      toast.error('Failed to create PDF file');
    } finally {
      setPdfGenerating(false);
    }
  };

  const summary = reportData?.summary || {
    totalIncome: 0,
    totalExpenses: 0,
    netSavings: 0,
    savingsRate: 0,
    transactionCount: 0,
    incomeCount: 0,
    expenseCount: 0,
  };

  return (
    <AppLayout
      title="Financial Statements & Reports"
      subtitle="Formal audit statements, monthly closing summaries and downloadable PDF documentation"
    >
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-primaryText">
            Financial Statement Generation
          </h2>
          <p className="text-xs text-secondaryText mt-0.5">
            Audit-ready reporting with exact monetary calculations.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          icon={Download}
          loading={pdfGenerating}
          onClick={handleExportPDF}
        >
          Download PDF Statement
        </Button>
      </div>

      {/* 2. Scope & Date Selection Bar */}
      <div className="bg-card border border-border rounded-xl p-4 mb-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Mode Switch */}
          <div className="flex rounded-lg bg-elevated p-1 border border-border text-xs">
            <button
              onClick={() => setReportType('monthly')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                reportType === 'monthly'
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-secondaryText hover:text-primaryText'
              }`}
            >
              Monthly Statement
            </button>
            <button
              onClick={() => setReportType('custom')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                reportType === 'custom'
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-secondaryText hover:text-primaryText'
              }`}
            >
              Custom Date Range
            </button>
          </div>

          {/* Period Controls */}
          {reportType === 'monthly' ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-secondaryText font-medium">Select Period:</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
                className="bg-elevated border border-border text-primaryText rounded-lg px-2.5 py-1.5 focus:outline-none"
              >
                {MONTH_NAMES.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
                className="bg-elevated border border-border text-primaryText rounded-lg px-2.5 py-1.5 focus:outline-none"
              >
                {[selectedYear - 1, selectedYear, selectedYear + 1].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <form onSubmit={handleApplyCustomRange} className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-elevated border border-border text-primaryText rounded-lg px-2.5 py-1.5 focus:outline-none"
              />
              <span className="text-secondaryText">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-elevated border border-border text-primaryText rounded-lg px-2.5 py-1.5 focus:outline-none"
              />
              <Button type="submit" variant="secondary" size="xs">
                Apply Range
              </Button>
            </form>
          )}
        </div>
      </div>

      {/* 3. Statement Document Preview Sheet */}
      <div className="bg-card border border-border rounded-xl shadow-2xl overflow-hidden mb-6">
        {/* Document Header Band */}
        <div className="bg-[#10172A] p-6 border-b border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-primaryText tracking-tight">SpendWise</span>
              <span className="text-[11px] bg-accent/15 text-accent border border-accent/20 px-2 py-0.5 rounded font-medium">
                Official Statement
              </span>
            </div>
            <p className="text-xs text-secondaryText mt-1">
              Account: {reportData?.reportInfo?.userName} ({reportData?.reportInfo?.userEmail})
            </p>
          </div>

          <div className="sm:text-right text-xs">
            <span className="text-secondaryText font-medium">Reporting Window:</span>
            <p className="text-sm font-bold text-accent font-mono mt-0.5">
              {reportData?.reportInfo?.periodLabel}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center text-xs text-secondaryText">
            Compiling ledger calculations...
          </div>
        ) : (
          <div className="p-6 space-y-8">
            {/* Executive Summary Metrics Grid */}
            <div>
              <h3 className="text-xs uppercase tracking-wider font-bold text-secondaryText mb-3">
                1. Executive Financial Summary
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-elevated/40 border border-border">
                  <span className="text-[10px] uppercase font-semibold text-secondaryText">Gross Income</span>
                  <p className="text-lg font-bold text-success font-mono mt-1">
                    +{formatCurrency(summary.totalIncome, user?.currency || 'INR')}
                  </p>
                  <span className="text-[10px] text-secondaryText">{summary.incomeCount} records</span>
                </div>

                <div className="p-4 rounded-xl bg-elevated/40 border border-border">
                  <span className="text-[10px] uppercase font-semibold text-secondaryText">Total Outflow</span>
                  <p className="text-lg font-bold text-danger font-mono mt-1">
                    -{formatCurrency(summary.totalExpenses, user?.currency || 'INR')}
                  </p>
                  <span className="text-[10px] text-secondaryText">{summary.expenseCount} records</span>
                </div>

                <div className="p-4 rounded-xl bg-elevated/40 border border-border">
                  <span className="text-[10px] uppercase font-semibold text-secondaryText">Net Savings / Cash Flow</span>
                  <p className={`text-lg font-bold font-mono mt-1 ${summary.netSavings >= 0 ? 'text-primaryText' : 'text-danger'}`}>
                    {summary.netSavings >= 0 ? '+' : ''}{formatCurrency(summary.netSavings, user?.currency || 'INR')}
                  </p>
                  <span className="text-[10px] text-secondaryText">Period balance</span>
                </div>

                <div className="p-4 rounded-xl bg-elevated/40 border border-border">
                  <span className="text-[10px] uppercase font-semibold text-secondaryText">Savings Efficiency</span>
                  <p className="text-lg font-bold text-accent font-mono mt-1">{summary.savingsRate}%</p>
                  <span className="text-[10px] text-secondaryText">Retained capital ratio</span>
                </div>
              </div>
            </div>

            {/* Category Breakdown Tables (Expenses & Incomes) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Expense Category Breakdown */}
              <div>
                <h3 className="text-xs uppercase tracking-wider font-bold text-secondaryText mb-3">
                  2. Category Expense Breakdown
                </h3>
                <div className="border border-border/80 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-elevated/40 text-secondaryText border-b border-border">
                        <th className="py-2.5 px-3 font-semibold">Category</th>
                        <th className="py-2.5 px-3 font-semibold text-center">Tx Count</th>
                        <th className="py-2.5 px-3 font-semibold text-center">Share</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {reportData?.expenseCategories?.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-4 text-center text-secondaryText">
                            No expenses recorded in this period.
                          </td>
                        </tr>
                      ) : (
                        reportData?.expenseCategories?.map((c) => (
                          <tr key={c.category} className="hover:bg-elevated/20">
                            <td className="py-2.5 px-3 font-medium text-primaryText flex items-center gap-2">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: getCategoryColor(c.category) }}
                              />
                              {c.category}
                            </td>
                            <td className="py-2.5 px-3 text-center text-secondaryText">{c.count}</td>
                            <td className="py-2.5 px-3 text-center font-mono text-accent">{c.percentage}%</td>
                            <td className="py-2.5 px-3 text-right font-bold font-mono text-danger">
                              {formatCurrency(c.amount, user?.currency || 'INR')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Income Category Breakdown */}
              <div>
                <h3 className="text-xs uppercase tracking-wider font-bold text-secondaryText mb-3">
                  3. Income Sources Summary
                </h3>
                <div className="border border-border/80 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-elevated/40 text-secondaryText border-b border-border">
                        <th className="py-2.5 px-3 font-semibold">Source</th>
                        <th className="py-2.5 px-3 font-semibold text-center">Tx Count</th>
                        <th className="py-2.5 px-3 font-semibold text-center">Share</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {reportData?.incomeCategories?.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-4 text-center text-secondaryText">
                            No income recorded in this period.
                          </td>
                        </tr>
                      ) : (
                        reportData?.incomeCategories?.map((c) => (
                          <tr key={c.category} className="hover:bg-elevated/20">
                            <td className="py-2.5 px-3 font-medium text-primaryText">{c.category}</td>
                            <td className="py-2.5 px-3 text-center text-secondaryText">{c.count}</td>
                            <td className="py-2.5 px-3 text-center font-mono text-success">{c.percentage}%</td>
                            <td className="py-2.5 px-3 text-right font-bold font-mono text-success">
                              {formatCurrency(c.amount, user?.currency || 'INR')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Itemized Transaction Ledger */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs uppercase tracking-wider font-bold text-secondaryText">
                  4. Complete Itemized Ledger ({reportData?.transactions?.length || 0} entries)
                </h3>
                <span className="text-[11px] text-secondaryText">
                  Sorted chronologically
                </span>
              </div>
              <div className="border border-border/80 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-elevated/40 text-secondaryText border-b border-border">
                      <th className="py-2.5 px-3 font-semibold">Date</th>
                      <th className="py-2.5 px-3 font-semibold">Title</th>
                      <th className="py-2.5 px-3 font-semibold">Category</th>
                      <th className="py-2.5 px-3 font-semibold">Type</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {reportData?.transactions?.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-secondaryText">
                          No transactions found for the selected reporting period.
                        </td>
                      </tr>
                    ) : (
                      reportData?.transactions?.map((t) => {
                        const isIncome = t.type === 'income';
                        return (
                          <tr key={t._id} className="hover:bg-elevated/20">
                            <td className="py-2 px-3 text-secondaryText whitespace-nowrap">
                              {formatDate(t.date, 'standard')}
                            </td>
                            <td className="py-2 px-3 font-medium text-primaryText">
                              {t.title}
                            </td>
                            <td className="py-2 px-3 text-secondaryText">{t.category}</td>
                            <td className="py-2 px-3">
                              <span
                                className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                                  isIncome ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
                                }`}
                              >
                                {t.type}
                              </span>
                            </td>
                            <td
                              className={`py-2 px-3 text-right font-bold font-mono ${
                                isIncome ? 'text-success' : 'text-danger'
                              }`}
                            >
                              {isIncome ? '+' : '-'}{formatCurrency(t.amount, user?.currency || 'INR')}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default ReportsPage;
