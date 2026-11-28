import React from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ArrowRight,
  TrendingUp,
  PieChart,
  Target,
  FileText,
  ShieldCheck,
  CheckCircle,
  BarChart3,
  Layers,
  Sparkles,
} from 'lucide-react';
import Button from '../components/common/Button';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background text-primaryText selection:bg-accent selection:text-white">
      {/* 1. Navigation */}
      <nav className="border-b border-border/80 sticky top-0 z-40 bg-sidebar/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/20 border border-accent/40 flex items-center justify-center text-accent">
              <Wallet className="w-4.5 h-4.5" />
            </div>
            <span className="text-base font-bold tracking-tight text-primaryText">SpendWise</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-xs font-medium text-secondaryText">
            <a href="#features" className="hover:text-primaryText transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-primaryText transition-colors">How It Works</a>
            <a href="#security" className="hover:text-primaryText transition-colors">Security</a>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-32 overflow-hidden">
        {/* Subtle radial lighting */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-elevated border border-border text-xs text-secondaryText mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span>Modern Personal Finance Architecture</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-primaryText leading-[1.15] max-w-4xl mx-auto">
            Take Control of <span className="text-accent">Your Money.</span>
          </h1>

          <p className="mt-5 text-sm sm:text-base md:text-lg text-secondaryText max-w-2xl mx-auto leading-relaxed">
            Track your expenses, manage your budgets and build better financial habits with SpendWise. Built with fintech-grade precision and clarity.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link to="/register" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-lg shadow-accent/20">
                Get Started Free
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
            <a href="#features" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                Explore Features
              </Button>
            </a>
          </div>

          {/* Fintech Dashboard Preview Mockup */}
          <div className="mt-14 relative max-w-4xl mx-auto rounded-xl border border-border bg-card p-3 sm:p-5 shadow-2xl">
            {/* Window bar */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-border/80 text-left">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-danger/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-warning/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-success/80" />
                <span className="ml-2 text-[11px] font-mono text-secondaryText">spendwise.app/dashboard</span>
              </div>
              <span className="text-[10px] text-accent font-medium bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                LIVE INTERFACE PREVIEW
              </span>
            </div>

            {/* Dashboard Mock Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
              <div className="bg-elevated/40 border border-border/80 rounded-lg p-3">
                <span className="text-[10px] uppercase tracking-wider text-secondaryText">Total Balance</span>
                <p className="text-base sm:text-lg font-bold text-primaryText mt-1">₹72,400.00</p>
                <span className="text-[10px] text-success font-medium">+14.2% vs last month</span>
              </div>
              <div className="bg-elevated/40 border border-border/80 rounded-lg p-3">
                <span className="text-[10px] uppercase tracking-wider text-secondaryText">Monthly Income</span>
                <p className="text-base sm:text-lg font-bold text-success mt-1">₹1,10,500.00</p>
                <span className="text-[10px] text-secondaryText">3 sources</span>
              </div>
              <div className="bg-elevated/40 border border-border/80 rounded-lg p-3">
                <span className="text-[10px] uppercase tracking-wider text-secondaryText">Monthly Expenses</span>
                <p className="text-base sm:text-lg font-bold text-danger mt-1">₹38,100.00</p>
                <span className="text-[10px] text-success font-medium">-6.5% vs last month</span>
              </div>
              <div className="bg-elevated/40 border border-border/80 rounded-lg p-3">
                <span className="text-[10px] uppercase tracking-wider text-secondaryText">Savings Rate</span>
                <p className="text-base sm:text-lg font-bold text-accent mt-1">65.5%</p>
                <span className="text-[10px] text-secondaryText">Above 20% benchmark</span>
              </div>
            </div>

            {/* Simulated bar chart representation */}
            <div className="mt-4 bg-elevated/30 border border-border/60 rounded-lg p-4 flex items-end justify-between h-28 gap-2">
              {['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((m, i) => (
                <div key={m} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="w-full max-w-[28px] flex items-end justify-center gap-1 h-20">
                    <div
                      className="w-1/2 bg-success rounded-t-sm"
                      style={{ height: `${[60, 75, 70, 85, 90, 80][i]}%` }}
                    />
                    <div
                      className="w-1/2 bg-danger rounded-t-sm"
                      style={{ height: `${[40, 45, 50, 38, 42, 35][i]}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-secondaryText">{m}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Features Section */}
      <section id="features" className="py-20 border-t border-border/80 bg-sidebar/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-wider font-semibold text-accent">Capabilities</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-primaryText mt-2">
              Engineered for absolute financial awareness
            </h2>
            <p className="text-xs sm:text-sm text-secondaryText mt-2">
              Every tool and visualization is designed to deliver immediate, actionable understanding of your money.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Feature 1 */}
            <div className="bg-card border border-border rounded-xl p-6 hover:border-accent/40 transition-all">
              <div className="w-10 h-10 rounded-lg bg-accent/15 border border-accent/25 text-accent flex items-center justify-center mb-4">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-primaryText mb-2">Expense Tracking</h3>
              <p className="text-xs text-secondaryText leading-relaxed">
                Log income and expenses with predefined categories, searchable notes and multi-criteria filters. Prevent double counting and maintain precision.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-card border border-border rounded-xl p-6 hover:border-accent/40 transition-all">
              <div className="w-10 h-10 rounded-lg bg-secondary/15 border border-secondary/25 text-secondary flex items-center justify-center mb-4">
                <PieChart className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-primaryText mb-2">Budget Management</h3>
              <p className="text-xs text-secondaryText leading-relaxed">
                Set monthly category limits. Real-time consumption monitoring triggers alerts at 80% usage and 100% threshold breach.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-card border border-border rounded-xl p-6 hover:border-accent/40 transition-all">
              <div className="w-10 h-10 rounded-lg bg-success/15 border border-success/25 text-success flex items-center justify-center mb-4">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-primaryText mb-2">Financial Analytics</h3>
              <p className="text-xs text-secondaryText leading-relaxed">
                Understand spending habits through 6-month comparative trends, category donuts and automated data-driven financial insights.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-card border border-border rounded-xl p-6 hover:border-accent/40 transition-all">
              <div className="w-10 h-10 rounded-lg bg-warning/15 border border-warning/25 text-warning flex items-center justify-center mb-4">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-primaryText mb-2">Savings Goals</h3>
              <p className="text-xs text-secondaryText leading-relaxed">
                Define long-term targets with strict contribution ledgers, target deadlines, remaining balance calculations and completion tracking.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-card border border-border rounded-xl p-6 hover:border-accent/40 transition-all">
              <div className="w-10 h-10 rounded-lg bg-accent/15 border border-accent/25 text-accent flex items-center justify-center mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-primaryText mb-2">Downloadable PDF Reports</h3>
              <p className="text-xs text-secondaryText leading-relaxed">
                Export formal financial statements with branded headers, category breakdowns and itemized transaction ledgers in one click.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-card border border-border rounded-xl p-6 hover:border-accent/40 transition-all">
              <div className="w-10 h-10 rounded-lg bg-secondary/15 border border-secondary/25 text-secondary flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-primaryText mb-2">Fintech Security</h3>
              <p className="text-xs text-secondaryText leading-relaxed">
                Protected by bcrypt hashing, JWT authentication and strict record-level user data isolation. Zero exposure across user tenants.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How It Works Section */}
      <section id="how-it-works" className="py-20 border-t border-border/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-wider font-semibold text-accent">Workflow</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-primaryText mt-2">
              Three steps to complete financial clarity
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="relative bg-card border border-border rounded-xl p-6">
              <div className="w-8 h-8 rounded-full bg-elevated border border-border text-accent flex items-center justify-center font-bold text-sm mb-4">
                1
              </div>
              <h4 className="text-sm font-semibold text-primaryText mb-2">Create your account</h4>
              <p className="text-xs text-secondaryText leading-relaxed">
                Register in seconds. Set your preferred currency (default INR ₹) and baseline monthly income targets.
              </p>
            </div>

            <div className="relative bg-card border border-border rounded-xl p-6">
              <div className="w-8 h-8 rounded-full bg-elevated border border-border text-accent flex items-center justify-center font-bold text-sm mb-4">
                2
              </div>
              <h4 className="text-sm font-semibold text-primaryText mb-2">Track your finances</h4>
              <p className="text-xs text-secondaryText leading-relaxed">
                Record your daily transactions and assign category budgets. SpendWise updates your progress instantly.
              </p>
            </div>

            <div className="relative bg-card border border-border rounded-xl p-6">
              <div className="w-8 h-8 rounded-full bg-elevated border border-border text-accent flex items-center justify-center font-bold text-sm mb-4">
                3
              </div>
              <h4 className="text-sm font-semibold text-primaryText mb-2">Understand & build habits</h4>
              <p className="text-xs text-secondaryText leading-relaxed">
                Review automated spending insights, monitor budget health and export monthly PDF statements with ease.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CTA Section */}
      <section className="py-16 border-t border-border/80 bg-sidebar/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-primaryText">
            Ready to take control of your money?
          </h2>
          <p className="text-xs sm:text-sm text-secondaryText mt-2 max-w-xl mx-auto">
            Experience SpendWise today. Explore with pre-seeded demo records or create your private workspace.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link to="/register">
              <Button variant="primary" size="md">
                Get Started Now
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" size="md">
                Open Demo Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="border-t border-border bg-[#080C19] py-10 text-xs text-secondaryText">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md bg-accent/20 border border-accent/40 flex items-center justify-center text-accent">
              <Wallet className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-primaryText">SpendWise</span>
            <span className="text-border">|</span>
            <span>WD401 Group Capstone Project</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-primaryText">Features</a>
            <a href="#how-it-works" className="hover:text-primaryText">How It Works</a>
            <Link to="/login" className="hover:text-primaryText">Sign In</Link>
          </div>

          <p className="text-[11px] text-secondaryText/70">
            &copy; {new Date().getFullYear()} SpendWise Platform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
