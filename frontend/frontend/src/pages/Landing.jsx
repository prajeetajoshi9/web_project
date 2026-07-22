import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  FileDown,
  LayoutDashboard,
  LockKeyhole,
  PieChart,
  Search,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";

import Logo from "../assets/logo.png";
import "../styles/landing.css";

function Landing() {
  return (
    <div className="landing-page">
      <nav className="landing-navbar-wrapper">
        <div className="landing-navbar">
          <Link
            to="/"
            className="landing-brand"
          >
            <img
              src={Logo}
              alt="BudgetBuddy logo"
              className="landing-logo-image"
            />

            <div className="landing-brand-text">
              <strong>BudgetBuddy</strong>
              <span>Track. Manage. Save.</span>
            </div>
          </Link>

          <div className="landing-nav-center">
            <a href="#features">
              Features
            </a>

            <a href="#why-budgetbuddy">
              Why BudgetBuddy?
            </a>

            <a href="#security">
              Security
            </a>
          </div>

          <div className="landing-links">
            <Link
              to="/login"
              className="landing-login-link"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="landing-navbar-button"
            >
              Get Started
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </nav>

      <main>
        <section className="landing-hero">
          <div className="hero-content">
            <div className="hero-badge">
              <CheckCircle2 size={16} />

              Smart personal finance management
            </div>

            <h1>
              Take control of your money with
              <span> BudgetBuddy.</span>
            </h1>

            <p className="hero-text">
              Track your income, manage expenses, set
              monthly budgets, receive spending alerts,
              compare monthly activity, and generate
              financial reports from one simple system.
            </p>

            <div className="hero-buttons">
              <Link
                to="/register"
                className="primary-btn"
              >
                Create Free Account
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/login"
                className="secondary-btn"
              >
                Sign In
              </Link>
            </div>

            <div className="hero-benefits">
              <span>
                <CheckCircle2 size={16} />
                Track every transaction
              </span>

              <span>
                <CheckCircle2 size={16} />
                Receive budget alerts
              </span>

              <span>
                <CheckCircle2 size={16} />
                Download financial reports
              </span>
            </div>
          </div>

          <div className="dashboard-preview-window">
            <div className="preview-browser-bar">
              <div className="preview-browser-dots">
                <span />
                <span />
                <span />
              </div>

              <div className="preview-browser-address">
                budgetbuddy.app/dashboard
              </div>
            </div>

            <div className="preview-dashboard">
              <aside className="preview-sidebar">
                <div className="preview-sidebar-brand">
                  <img
                    src={Logo}
                    alt=""
                  />

                  <div>
                    <strong>BudgetBuddy</strong>
                    <span>User Panel</span>
                  </div>
                </div>

                <div className="preview-sidebar-menu">
                  <div className="preview-menu-active">
                    <LayoutDashboard size={14} />
                    Dashboard
                  </div>

                  <div>
                    <Wallet size={14} />
                    Budget
                  </div>

                  <div>
                    <TrendingUp size={14} />
                    Income
                  </div>

                  <div>
                    <TrendingDown size={14} />
                    Expense
                  </div>

                  <div>
                    <PieChart size={14} />
                    Reports
                  </div>
                </div>
              </aside>

              <div className="preview-main">
                <div className="preview-dashboard-header">
                  <div>
                    <h3>Hello, User 👋</h3>
                    <p>
                      Here is your financial overview.
                    </p>
                  </div>

                  <div className="preview-header-buttons">
                    <span>+ Income</span>
                    <span>+ Expense</span>
                  </div>
                </div>

                <div className="preview-card-grid">
                  <div className="preview-stat-card balance-stat">
                    <span>Total Balance</span>

                    <strong>Rs. 124,500</strong>

                    <small>
                      Income minus expense
                    </small>
                  </div>

                  <div className="preview-stat-card income-stat">
                    <span>Total Income</span>

                    <strong>Rs. 150,000</strong>

                    <small>
                      Income received
                    </small>
                  </div>

                  <div className="preview-stat-card expense-stat">
                    <span>Total Expense</span>

                    <strong>Rs. 25,500</strong>

                    <small>
                      Total spending
                    </small>
                  </div>

                  <div className="preview-stat-card budget-stat">
                    <span>Current Budget</span>

                    <strong>Rs. 40,000</strong>

                    <small>
                      63.7% used
                    </small>
                  </div>
                </div>

                <div className="preview-budget-panel">
                  <div className="preview-budget-panel-header">
                    <div>
                      <strong>
                        Monthly Budget Progress
                      </strong>

                      <span>
                        Track your monthly spending.
                      </span>
                    </div>

                    <b>63.7%</b>
                  </div>

                  <div className="preview-budget-numbers">
                    <div>
                      <span>Budget</span>
                      <strong>Rs. 40,000</strong>
                    </div>

                    <div>
                      <span>Spent</span>
                      <strong className="preview-red">
                        Rs. 25,500
                      </strong>
                    </div>

                    <div>
                      <span>Remaining</span>
                      <strong className="preview-green">
                        Rs. 14,500
                      </strong>
                    </div>
                  </div>

                  <div className="preview-progress-track">
                    <div className="preview-progress-fill" />
                  </div>
                </div>

                <div className="preview-bottom-grid">
                  <div className="preview-chart-card">
                    <strong>
                      Expense by Category
                    </strong>

                    <div className="preview-donut">
                      <div />
                    </div>

                    <small>
                      Food · Travel · Bills
                    </small>
                  </div>

                  <div className="preview-chart-card">
                    <strong>
                      Income vs Expense
                    </strong>

                    <div className="preview-bars">
                      <span className="preview-income-bar" />
                      <span className="preview-expense-bar" />
                    </div>

                    <small>
                      Monthly comparison
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-trust">
          <p>
            Everything you need to manage your personal
            finances
          </p>

          <div>
            <span>Income Tracking</span>
            <span>Expense Management</span>
            <span>Budget Alerts</span>
            <span>Financial Reports</span>
            <span>Monthly Comparison</span>
          </div>
        </section>

        <section
          className="landing-features"
          id="features"
        >
          <div className="landing-section-heading">
            <span>
              COMPLETE FINANCIAL MANAGEMENT
            </span>

            <h2>
              One dashboard for your complete financial
              activity
            </h2>

            <p>
              BudgetBuddy gives you practical tools to
              understand where your money comes from, where
              it goes, and how much remains.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-box">
              <div className="feature-icon income-feature-icon">
                <Wallet size={24} />
              </div>

              <h3>Income and Expenses</h3>

              <p>
                Add, edit, delete, organize, and search all
                your financial records from one place.
              </p>
            </article>

            <article className="feature-box">
              <div className="feature-icon report-feature-icon">
                <BarChart3 size={24} />
              </div>

              <h3>Charts and Reports</h3>

              <p>
                View category charts, monthly comparisons,
                transaction history, and financial
                summaries.
              </p>
            </article>

            <article className="feature-box">
              <div className="feature-icon budget-feature-icon">
                <Bell size={24} />
              </div>

              <h3>Budget Monitoring</h3>

              <p>
                Set a monthly budget and receive warning
                notifications as your spending approaches
                the limit.
              </p>
            </article>

            <article className="feature-box">
              <div className="feature-icon search-feature-icon">
                <Search size={24} />
              </div>

              <h3>Quick Expense Search</h3>

              <p>
                Find expenses instantly using the title,
                category, amount, note, or transaction date.
              </p>
            </article>
          </div>
        </section>

        <section
          className="why-budgetbuddy-section"
          id="why-budgetbuddy"
        >
          <div className="why-budgetbuddy-content">
            <span className="section-label">
              WHY BUDGETBUDDY?
            </span>

            <h2>
              Because managing money should be simple,
              clear, and useful.
            </h2>

            <p>
              Many people know how much they earn but do not
              know exactly where their money goes.
              BudgetBuddy turns scattered financial records
              into a clear monthly overview so users can
              make better financial decisions.
            </p>

            <div className="why-reasons">
              <div className="why-reason">
                <div className="why-number">
                  01
                </div>

                <div>
                  <h3>
                    Understand your actual spending
                  </h3>

                  <p>
                    See which categories use most of your
                    money instead of guessing where your
                    income disappeared.
                  </p>
                </div>
              </div>

              <div className="why-reason">
                <div className="why-number">
                  02
                </div>

                <div>
                  <h3>
                    Avoid going over budget
                  </h3>

                  <p>
                    Budget warnings help you recognize
                    overspending before your monthly budget
                    is completely used.
                  </p>
                </div>
              </div>

              <div className="why-reason">
                <div className="why-number">
                  03
                </div>

                <div>
                  <h3>
                    Make better monthly decisions
                  </h3>

                  <p>
                    Compare this month with last month and
                    identify whether your spending habits
                    are improving.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="why-benefit-panel">
            <div className="why-benefit-top">
              <span>Your financial picture</span>
              <strong>Clear and organized</strong>
            </div>

            <div className="why-benefit-list">
              <div>
                <CheckCircle2 size={20} />

                <span>
                  All financial records in one place
                </span>
              </div>

              <div>
                <CheckCircle2 size={20} />

                <span>
                  Clear budget progress and warnings
                </span>
              </div>

              <div>
                <CheckCircle2 size={20} />

                <span>
                  Easy monthly expense comparison
                </span>
              </div>

              <div>
                <CheckCircle2 size={20} />

                <span>
                  Reports available in PDF and CSV
                </span>
              </div>

              <div>
                <CheckCircle2 size={20} />

                <span>
                  Light and dark appearance modes
                </span>
              </div>
            </div>

            <Link
              to="/register"
              className="why-benefit-button"
            >
              Start Managing Your Money
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>

        <section
          className="landing-security-section"
          id="security"
        >
          <div className="security-main-icon">
            <ShieldCheck size={34} />
          </div>

          <div>
            <span className="section-label">
              SECURE AND PRIVATE
            </span>

            <h2>
              Your financial account stays protected.
            </h2>

            <p>
              BudgetBuddy uses protected authentication,
              role-based access, password encryption, and
              secured application routes.
            </p>
          </div>

          <div className="security-features">
            <span>
              <LockKeyhole size={18} />
              Encrypted passwords
            </span>

            <span>
              <ShieldCheck size={18} />
              JWT authentication
            </span>

            <span>
              <FileDown size={18} />
              Protected reports
            </span>
          </div>
        </section>

        <section className="landing-cta">
          <div>
            <span>
              START MANAGING YOUR MONEY TODAY
            </span>

            <h2>
              Build better financial habits with
              BudgetBuddy.
            </h2>

            <p>
              Create your account and begin tracking your
              income, expenses, and budget in minutes.
            </p>
          </div>

          <Link
            to="/register"
            className="landing-cta-button"
          >
            Create Account
            <ArrowRight size={18} />
          </Link>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-brand">
          <img
            src={Logo}
            alt="BudgetBuddy"
          />

          <div>
            <strong>BudgetBuddy</strong>
            <span>Personal Finance Tracker</span>
          </div>
        </div>

        <p>
          © {new Date().getFullYear()} BudgetBuddy. All
          rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default Landing;