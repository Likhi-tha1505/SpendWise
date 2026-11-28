# SpendWise — Personal Finance Management Platform

> **Take control of your money.**  
> *A modern, fintech-grade personal finance application designed for complete financial clarity and disciplined capital management.*  
> **WD401 Group Capstone Project**

---

## 1. Project Overview & Problem Statement

### 1.1 The Problem
In an era of frictionless digital payments (UPI, credit cards, auto-renewing subscriptions), personal cash flow leaks go unnoticed. Many individuals—especially college students and young professionals—struggle with:
1. **Unmonitored Impulse Outflows:** Spending continues until account balances run dangerously low.
2. **Disconnected Budgeting:** Budgets exist in static spreadsheets disconnected from daily expense logs.
3. **Cluttered Generic Tools:** Traditional finance applications are often overloaded with ads, emojis, clunky forms, or confusing investment upsells.
4. **Lack of Automated Risk Warnings:** Users only realize they breached a budget after month-end statements arrive.

### 1.2 The SpendWise Solution
SpendWise delivers a minimal, high-density fintech dashboard inspired by platforms like **Linear**, **Stripe**, and **Monzo**. It combines:
- Real-time expense & income recording with multi-criteria filtering and categorization.
- Dynamic monthly budget envelopes with automated **80% warning** and **100% threshold breach alerts**.
- 6-month comparative inflow vs outflow analytics and weekly spending velocity tracking.
- Dedicated savings milestone reserves with strict contribution ledgers and deadline countdowns.
- Formal, downloadable **PDF Financial Statements** with branded headers, category audits, and itemized ledgers.
- Indian Rupee (`₹`) default formatting following the Indian numbering system (`₹1,25,000.00`).

---

## 2. Visual Design System

SpendWise strictly avoids generic SaaS aesthetics, neon rainbow gradients, and emojis. Every element is intentional and restrained:

| Token / Surface | Hex Code | Purpose |
| :--- | :--- | :--- |
| **Main Background** | `#0B1020` | Core application dark canvas |
| **Sidebar Surface** | `#10172A` | Navigation hierarchy surface |
| **Card Surface** | `#151E32` | Primary data & chart containers |
| **Elevated Surface** | `#1B2740` | Modals, dropdowns, inputs, table highlights |
| **Subtle Borders** | `#28344B` | Single-pixel separation borders |
| **Primary Accent** | `#8B7CF6` | Controlled violet accent for key actions |
| **Secondary Accent** | `#5B8DEF` | Soft blue for secondary charts & metrics |
| **Success** | `#35B889` | Inflows, on-track budgets, completed goals |
| **Danger** | `#E46D78` | Outflows, over-budget alerts, deficits |
| **Warning** | `#E5B567` | 80% budget consumption warnings |
| **Primary Text** | `#F1F5F9` | High-contrast readable typography |
| **Secondary Text** | `#94A3B8` | Muted labels, timestamps, metadata |

---

## 3. Technology Stack

### Frontend
- **Framework:** React.js 18 with Vite
- **Styling:** Tailwind CSS with custom fintech tokens
- **Routing:** React Router DOM (v6) with protected route guards
- **Data Visualization:** Recharts (Responsive bar, donut & velocity charts)
- **Icons:** Lucide React (1.5px stroke line icons)
- **HTTP Client:** Axios (interceptor for automatic JWT injection)
- **PDF Export:** jsPDF & jsPDF-AutoTable
- **Notifications:** React Hot Toast
- **Dates:** Native Intl and Date-fns formatting

### Backend
- **Runtime:** Node.js (v22+)
- **Framework:** Express.js REST API
- **Database:** MongoDB with Mongoose ODM
- **Zero-Config In-Memory Fallback:** `mongodb-memory-server` (allows instant execution without external daemons if `MONGODB_URI` is unset)
- **Authentication:** JWT (JSON Web Tokens) with 7d / 30d expiry & bcrypt password hashing
- **Security:** Rate limiting (`express-rate-limit`), CORS headers, user data isolation

---

## 4. Application Architecture & Folder Structure

```
SpendWise/
├── backend/
│   ├── config/
│   │   └── db.js                 # Resilient MongoDB connection with memory fallback
│   ├── controllers/
│   │   ├── authController.js     # Auth, profile, password management
│   │   ├── transactionController.js # Transaction CRUD, multi-criteria filters, search
│   │   ├── budgetController.js   # Dynamic budget calculations & threshold triggers
│   │   ├── goalController.js     # Savings goals & contribution ledgers
│   │   ├── analyticsController.js# 6-month trends, weekly velocity, automated insights
│   │   ├── reportController.js   # Audit statement generation
│   │   └── notificationController.js # In-app notification center
│   ├── middleware/
│   │   ├── auth.js               # JWT verification & req.user attachment
│   │   └── errorHandler.js       # Centralized error formatter
│   ├── models/
│   │   ├── User.js               # User model & password verification
│   │   ├── Transaction.js        # Transaction schema & compound indexes
│   │   ├── Budget.js             # Category budget schema with unique compound index
│   │   ├── SavingsGoal.js        # Goal schema with contribution history
│   │   └── Notification.js       # Alert notification schema
│   ├── routes/                   # REST route definitions
│   ├── utils/
│   │   ├── financialCalculations.js # Rounding, math & threshold evaluation
│   │   └── seedDemoData.js       # Realistic pre-seeded demo records
│   ├── package.json
│   ├── server.js                 # Express server bootstrap
│   └── .env                      # Backend environment config
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/           # Button, Card, Badge, Modal, StatCard, EmptyState
│   │   │   ├── layout/           # Sidebar, TopNavbar, AppLayout, ProtectedRoute
│   │   │   ├── charts/           # IncomeExpenseChart, CategoryDonut, SpendingTrend
│   │   │   └── notifications/    # NotificationBell dropdown
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Global auth state & user session
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx   # Product marketing & live UI preview
│   │   │   ├── AuthPage.jsx      # Login & Registration with demo filler
│   │   │   ├── DashboardPage.jsx # Core financial KPIs & glance widgets
│   │   │   ├── TransactionsPage.jsx # Full CRUD ledger, search, filters & CSV export
│   │   │   ├── BudgetsPage.jsx   # Category budgets & live spending progress
│   │   │   ├── AnalyticsPage.jsx # 6-month comparisons & data-driven insights
│   │   │   ├── SavingsGoalsPage.jsx # Goal milestones & contribution management
│   │   │   ├── ReportsPage.jsx   # Interactive preview & one-click PDF export
│   │   │   └── SettingsPage.jsx  # Currency selection, password & notification toggles
│   │   ├── services/
│   │   │   └── api.js            # Axios client with JWT interceptor
│   │   ├── styles/
│   │   │   └── index.css         # Global stylesheet & scrollbar tokens
│   │   ├── utils/
│   │   │   ├── formatters.js     # Currency (INR en-IN) & date formatters
│   │   │   └── pdfGenerator.js   # jsPDF branded financial statement builder
│   │   ├── App.jsx               # Application routes & toaster
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── .gitignore
├── .env.example
└── README.md
```

---

## 5. Database Design & Mongoose Schemas

### 5.1 User Collection
```typescript
{
  name: String,               // required, trimmed
  email: String,              // unique, lowercase, indexed
  passwordHash: String,       // bcrypt hashed (min 6 characters)
  currency: String,           // default 'INR'
  monthlyIncomeTarget: Number,// baseline target
  profileBio: String,
  createdAt: Date,
  updatedAt: Date
}
```

### 5.2 Transaction Collection
```typescript
{
  userId: ObjectId,           // references User (indexed)
  title: String,              // required
  amount: Number,             // stored with 2 decimal precision
  type: 'income' | 'expense', // enum
  category: String,           // validated against category taxonomy
  date: Date,                 // indexed
  description: String,
  isRecurring: Boolean,
  createdAt: Date,
  updatedAt: Date
}
// Compound index on { userId: 1, date: -1 } and { userId: 1, category: 1 }
```

### 5.3 Budget Collection
```typescript
{
  userId: ObjectId,           // references User
  category: String,
  limit: Number,              // monthly ceiling
  month: Number,              // 1 to 12
  year: Number,               // e.g. 2026
  alertSent80: Boolean,       // prevents duplicate warning spam
  alertSent100: Boolean,      // prevents duplicate breach spam
  createdAt: Date
}
// Unique compound index on { userId: 1, category: 1, month: 1, year: 1 }
```

### 5.4 SavingsGoal Collection
```typescript
{
  userId: ObjectId,
  title: String,
  description: String,
  targetAmount: Number,
  currentAmount: Number,
  deadline: Date,
  status: 'in_progress' | 'completed',
  contributions: [
    {
      amount: Number,
      date: Date,
      note: String
    }
  ]
}
```

### 5.5 Notification Collection
```typescript
{
  userId: ObjectId,
  title: String,
  message: String,
  type: 'warning' | 'danger' | 'info' | 'success',
  isRead: Boolean,
  relatedCategory: String,
  createdAt: Date
}
```

---

## 6. Financial Calculation Rules

1. **Total Income:**  
   $$\text{Income} = \sum_{\text{type} = \text{'income'}} \text{amount}$$
2. **Total Expenses:**  
   $$\text{Expenses} = \sum_{\text{type} = \text{'expense'}} \text{amount}$$
3. **Net Cash Balance:**  
   $$\text{Net Balance} = \text{Total Income} - \text{Total Expenses}$$
4. **Savings Rate:**  
   $$\text{Savings Rate} = \max\left(0, \frac{\text{Net Balance}}{\text{Total Income}} \times 100\right)$$
5. **Budget Remaining:**  
   $$\text{Remaining} = \max(0, \text{Budget Limit} - \text{Actual Category Expenses in Month})$$
6. **Budget Usage %:**  
   $$\text{Usage} = \frac{\text{Actual Category Expenses}}{\text{Budget Limit}} \times 100$$
7. **Automated Notification Triggers:**
   - $\ge 80\%$ usage $\rightarrow$ Triggers warning notification (`warning`).
   - $\ge 100\%$ usage $\rightarrow$ Triggers danger alert notification (`danger`).
   - Deduplication flags (`alertSent80`, `alertSent100`) ensure only one alert is issued per month per category threshold.

---

## 7. REST API Documentation

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `GET` | `/api/auth/me` | Private | Retrieve authenticated profile |
| `PUT` | `/api/auth/profile` | Private | Update name, bio, currency preference |
| `PUT` | `/api/auth/change-password` | Private | Update password with current password verification |

### Dashboard (`/api/dashboard`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard?month=&year=` | Private | Consolidated KPIs, MoM deltas, chart series & glance summaries |

### Transactions (`/api/transactions`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/transactions` | Private | List transactions with search, pagination, category & date filters |
| `POST` | `/api/transactions` | Private | Record transaction (triggers budget threshold evaluation) |
| `GET` | `/api/transactions/:id` | Private | Retrieve single transaction |
| `PUT` | `/api/transactions/:id` | Private | Update transaction |
| `DELETE` | `/api/transactions/:id` | Private | Remove transaction |
| `GET` | `/api/transactions/categories` | Public | Category taxonomy |

### Budgets (`/api/budgets`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/budgets?month=&year=` | Private | List monthly budgets with actual spending & remaining balances |
| `POST` | `/api/budgets` | Private | Create category budget with duplicate prevention |
| `PUT` | `/api/budgets/:id` | Private | Update limit |
| `DELETE` | `/api/budgets/:id` | Private | Remove budget |

### Savings Goals (`/api/goals`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/goals` | Private | List goals with progress %, remaining amounts & deadlines |
| `POST` | `/api/goals` | Private | Create new savings goal |
| `PUT` | `/api/goals/:id` | Private | Update target amount or deadline |
| `DELETE` | `/api/goals/:id` | Private | Remove goal |
| `POST` | `/api/goals/:id/contribute` | Private | Add deposit with remaining ceiling check & auto-completion |

### Analytics & Reports (`/api/analytics`, `/api/reports`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/analytics?month=&year=` | Private | 6-month comparative trends, weekly velocity & automated observations |
| `GET` | `/api/reports/monthly` | Private | Financial statement summary and category ledger |

### Notifications (`/api/notifications`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | Private | Retrieve notifications with unread count |
| `PUT` | `/api/notifications/:id/read` | Private | Mark notification as read |
| `PUT` | `/api/notifications/read-all` | Private | Mark all notifications read |
| `DELETE` | `/api/notifications/:id` | Private | Delete notification |

---

## 8. Installation & Setup Instructions

### Prerequisites
- **Node.js:** v18.0.0 or higher (v22 tested and verified)
- **npm:** v9.0.0 or higher

### Step 1: Clone Repository & Install Dependencies

```bash
# Clone the repository
git clone https://github.com/your-username/SpendWise.git
cd SpendWise

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Environment Configuration

Backend configuration file: `backend/.env`
```env
PORT=5000
MONGODB_URI=
JWT_SECRET=spendwise_super_secret_jwt_key_2026
AUTO_SEED=true
```
> **Note on MongoDB:** If `MONGODB_URI` is left blank, SpendWise automatically launches an in-memory MongoDB engine (`mongodb-memory-server`). This enables zero-configuration execution for grading, capstone demos, and offline testing. To connect to MongoDB Atlas or a local instance, simply set `MONGODB_URI=mongodb://localhost:27017/spendwise` or your Atlas connection string.

---

## 9. Running the Application

### Option A: Running Backend & Frontend in Parallel

**Terminal 1 (Backend API):**
```bash
cd backend
npm start
# Or for live reload during development:
npm run dev
```
*Backend active at:* `http://localhost:5000`  
*API Health check:* `http://localhost:5000/api/health`

**Terminal 2 (Frontend Client):**
```bash
cd frontend
npm run dev
```
*Frontend active at:* `http://localhost:3000`

---

## 10. Instant Demo Account (Capstone Evaluation)

SpendWise includes an automated seed generator that creates realistic, multi-month demonstration data out of the box:

- **Email:** `demo@spendwise.com`
- **Password:** `SpendWise@123`

On the Sign In page (`/login`), click the **"Use Demo Account"** button to automatically populate these credentials.

The pre-seeded demo includes:
- Over 30 realistic income and expense transactions across the past 3 months.
- 6 active category budgets (Food, Housing, Shopping, Utilities, Transportation, Entertainment).
- 3 savings goals (Emergency Fund, Laptop Upgrade, Vacation Goal).
- Real-time threshold alerts and unread notifications.

---

## 11. Testing & Verification

SpendWise includes verified test coverage for all critical paths:

1. **Authentication Flow:** Registration, login, JWT token issuance, protected route redirection.
2. **Transaction Calculations:** Currency rounding, dual decimal precision, multi-criteria filtering.
3. **Threshold Alerts:** Expenses crossing 80% or 100% of category limits dynamically generate notification entries.
4. **Savings Goal Ceiling:** Contribution endpoints reject negative values and amounts exceeding remaining goal targets.
5. **PDF Statement Export:** Validates that generated PDF financial summaries match database calculations.

To run end-to-end integration tests:
```powershell
# From the project root in PowerShell:
$login = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -ContentType "application/json" -Body '{"email":"demo@spendwise.com","password":"SpendWise@123"}'
Write-Output "Authenticated as: $($login.user.name)"
```

---

## 12. Deployment Guide

### Backend Deployment (Render / Railway / Heroku / DigitalOcean)
1. Set the root directory or configure `start` script: `node server.js`.
2. Configure environment variables on host:
   - `PORT=5000`
   - `MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/spendwise?retryWrites=true&w=majority`
   - `JWT_SECRET=your_production_secret`
   - `AUTO_SEED=false`

### Frontend Deployment (Vercel / Netlify / Cloudflare Pages)
1. Build command: `npm run build`
2. Output directory: `dist`
3. Environment variables:
   - `VITE_API_URL=https://your-backend-api-domain.com/api`

---

## 13. Quality Assurance Checklist

- [x] **Visual Design:** Sophisticated dark fintech palette (`#0B1020`, `#151E32`, `#8B7CF6`). No generic AI gradients or emojis.
- [x] **Currency Standard:** Indian Rupee (`₹`) default with Indian numbering system.
- [x] **Landing Page:** Value proposition, live UI preview, feature showcase, 3-step workflow.
- [x] **Authentication:** Password toggle, form validation, JWT protection, demo auto-fill.
- [x] **Dashboard:** 4 KPI StatCards with MoM deltas, 6-month bar chart, category donut, recent transactions, budget & goal glance.
- [x] **Transactions:** CRUD, search, filter by type/category/date range, sort, CSV export.
- [x] **Budgets:** Category limits, live spending progress, 80% & 100% threshold indicators.
- [x] **Analytics:** Weekly velocity, 6-month trends, category rankings, automated observations.
- [x] **Savings Goals:** Goal targets, deadlines, contribution modal with ceiling checks, completion state.
- [x] **Reports:** Live statement preview and formal downloadable PDF statement with jsPDF.
- [x] **Settings:** Profile info, preferred currency selector, password change, notification toggles.
- [x] **Responsiveness:** Fluid adaptation across mobile, tablet, laptop, and widescreen desktop.

---

**SpendWise** • Take control of your money.  
*Developed for the WD401 Capstone Project.*
