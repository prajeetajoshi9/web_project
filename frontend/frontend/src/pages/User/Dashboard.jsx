import { useEffect, useState } from "react";
import {Link,useNavigate,} from "react-router-dom";
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  PieChart,
  PlusCircle,
  Settings,
  TrendingDown,
  TrendingUp,
  User,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../../service/Api";
import ExpensePieChart from "../../component/charts/ExpensePieChart";
import IncomeExpenseBarChart from "../../component/charts/IncomeExpenseBarChart";
import "../../styles/userDashboard.css";
import Logo from "../../assets/logo.png";

function Dashboard() {

  const navigate = useNavigate();

  const savedUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [sidebarOpen, setSidebarOpen] =
  useState(false);

  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    currentBudget: 0,
    balance: 0,
    budgetUsed: 0,
    budgetRemaining: 0,
    currentMonthExpense: 0,
    previousMonthExpense: 0,
    expenseChangePercentage: 0,
  });

  const [recentTransactions, setRecentTransactions] =
    useState([]);

  const [expenses, setExpenses] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const formatCurrency = (amount) => {
    const currency = savedUser.currency || "NPR";

    const currencyDetails = {
      NPR: {
        symbol: "Rs.",
        locale: "en-NP",
      },
      USD: {
        symbol: "$",
        locale: "en-US",
      },
      INR: {
        symbol: "₹",
        locale: "en-IN",
      },
      EUR: {
        symbol: "€",
        locale: "de-DE",
      },
    };

    const selectedCurrency =
      currencyDetails[currency] ||
      currencyDetails.NPR;

    const formattedAmount = Number(
      amount || 0
    ).toLocaleString(selectedCurrency.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return `${selectedCurrency.symbol} ${formattedAmount}`;
  };

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const token = localStorage.getItem("token");

        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const dashboardResponse = await API.get(
          "/dashboard/summary",
          config
        );

        const summaryData =
          dashboardResponse.data.summary || {};

        setSummary({
          totalIncome: Number(
            summaryData.totalIncome || 0
          ),
          totalExpense: Number(
            summaryData.totalExpense || 0
          ),
          currentBudget: Number(
            summaryData.currentBudget || 0
          ),
          balance: Number(
            summaryData.balance || 0
          ),
          budgetUsed: Number(
            summaryData.budgetUsed || 0
          ),
          budgetRemaining: Number(
            summaryData.budgetRemaining || 0
          ),
          currentMonthExpense: Number(
            summaryData.currentMonthExpense || 0
          ),
          previousMonthExpense: Number(
            summaryData.previousMonthExpense || 0
          ),
          expenseChangePercentage: Number(
            summaryData.expenseChangePercentage || 0
          ),
        });

        setRecentTransactions(
          dashboardResponse.data.recentTransactions || []
        );

        setExpenses(
          dashboardResponse.data.expenses || []
        );

        const notificationResponse = await API.get(
          "/notifications/getAll",
          config
        );

        setUnreadCount(
          Number(
            notificationResponse.data.unreadCount || 0
          )
        );
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );
  
    if (!confirmLogout) {
      return;
    }
  
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  
    toast.success("Logged out successfully");
  
    navigate("/login");
  };

  const getExpenseComparisonText = () => {
    const currentExpense = Number(
      summary.currentMonthExpense || 0
    );

    const previousExpense = Number(
      summary.previousMonthExpense || 0
    );

    const percentage = Number(
      summary.expenseChangePercentage || 0
    );

    if (
      currentExpense === 0 &&
      previousExpense === 0
    ) {
      return "No expense recorded this month";
    }

    if (
      currentExpense > 0 &&
      previousExpense === 0
    ) {
      return "No expense recorded last month";
    }

    if (percentage > 0) {
      return `${percentage.toFixed(
        1
      )}% more than last month`;
    }

    if (percentage < 0) {
      return `${Math.abs(
        percentage
      ).toFixed(1)}% less than last month`;
    }

    return "Same as last month";
  };

  const getExpenseComparisonClass = () => {
    const percentage = Number(
      summary.expenseChangePercentage || 0
    );

    return percentage <= 0
      ? "positive"
      : "negative";
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <h2>Loading dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="user-dashboard">

<header className="mobile-dashboard-bar">
  <div className="mobile-dashboard-brand">
    <img
      src={Logo}
      alt="BudgetBuddy"
    />

    <strong>BudgetBuddy</strong>
  </div>

  <button
    type="button"
    className="mobile-menu-button"
    onClick={() => setSidebarOpen(true)}
    aria-label="Open navigation menu"
  >
    <Menu size={24} />
  </button>
</header>
<aside

  className={
    sidebarOpen
      ? "user-sidebar mobile-open"
      : "user-sidebar"
  }
>
<button
  type="button"
  className="mobile-sidebar-close"
  onClick={() => setSidebarOpen(false)}
  aria-label="Close navigation menu"
>
  <X size={22} />
</button>
        <div>
        <div className="user-brand">
  <div className="user-brand-icon">
    <img
      src={Logo}
      alt="BudgetBuddy"
    />
  </div>

  <div className="user-brand-text">
    <h2>BudgetBuddy</h2>
    <span>Personal Finance</span>
  </div>
</div>
<nav>
  <Link
    className="active"
    to="/dashboard"
    onClick={() => setSidebarOpen(false)}
  >
    <LayoutDashboard size={18} />
    Dashboard
  </Link>

  <Link
    to="/budget"
    onClick={() => setSidebarOpen(false)}
  >
    <Wallet size={18} />
    Budget
  </Link>

  <Link
    to="/income"
    onClick={() => setSidebarOpen(false)}
  >
    <TrendingUp size={18} />
    Income
  </Link>

  <Link
    to="/expense"
    onClick={() => setSidebarOpen(false)}
  >
    <TrendingDown size={18} />
    Expense
  </Link>

  <Link
    to="/report"
    onClick={() => setSidebarOpen(false)}
  >
    <PieChart size={18} />
    Reports
  </Link>

  <Link
    to="/notifications"
    onClick={() => setSidebarOpen(false)}
  >
    <Bell size={18} />

    <span className="sidebar-link-text">
      Notifications
    </span>

    {unreadCount > 0 && (
      <span className="notification-badge">
        {unreadCount > 99
          ? "99+"
          : unreadCount}
      </span>
    )}
  </Link>

  <Link
    to="/profile"
    onClick={() => setSidebarOpen(false)}
  >
    <User size={18} />
    Profile
  </Link>

  <Link
    to="/settings"
    onClick={() => setSidebarOpen(false)}
  >
    <Settings size={18} />
    Settings
  </Link>
</nav>
        </div>

        <button
  type="button"
  className="logout-btn"
  onClick={() => {
    setSidebarOpen(false);
    handleLogout();
  }}
>
  <LogOut size={18} />
  Logout
</button>
</aside>

{sidebarOpen && (
  <button
    type="button"
    className="mobile-sidebar-overlay"
    onClick={() => setSidebarOpen(false)}
    aria-label="Close navigation menu"
  />
)}

<main className="dashboard-main">
      <header className="dashboard-header">

<div className="dashboard-header-left">
  <h1>Hello, {savedUser.name || "User"} 👋</h1>
  <p>Here is your financial overview.</p>
</div>

<div className="dashboard-header-actions">

  <Link
    to="/income"
    className="add-btn"
  >
    <PlusCircle size={18}/>
    Add Income
  </Link>

  <Link
    to="/expense"
    className="expense-quick-btn"
  >
    <PlusCircle size={18}/>
    Add Expense
  </Link>

  <button
    className="dashboard-profile-button"
    onClick={() => navigate("/profile")}
  >
    {savedUser.image ? (
      <img
        src={`http://localhost:8000/uploads/${savedUser.image}`}
        alt="profile"
        className="dashboard-profile-photo"
      />
    ) : (
      <div className="dashboard-profile-placeholder">
        {(savedUser.name || "U")[0].toUpperCase()}
      </div>
    )}
  </button>

</div>

</header>


        <section className="summary-grid">
          <div className="summary-card balance-card">
            <p>Total Balance</p>

            <h2>
              {formatCurrency(summary.balance)}
            </h2>

            <span
              className={
                Number(summary.balance) >= 0
                  ? "positive"
                  : "negative"
              }
            >
              Income minus expense
            </span>
          </div>

          <div className="summary-card income-summary-card">
            <p>Total Income</p>

            <h2>
              {formatCurrency(
                summary.totalIncome
              )}
            </h2>

            <span className="positive">
              Income received
            </span>
          </div>

          <div className="summary-card expense-summary-card">
            <p>Total Expense</p>

            <h2>
              {formatCurrency(
                summary.totalExpense
              )}
            </h2>

            <span className="negative">
              Total spending
            </span>
          </div>

          <div className="summary-card budget-summary-card">
            <p>Current Budget</p>

            <h2>
              {formatCurrency(
                summary.currentBudget
              )}
            </h2>

            <span className="budget-text">
              {Number(summary.currentBudget) > 0
                ? `${Number(
                    summary.budgetUsed || 0
                  ).toFixed(1)}% used`
                : "No budget"}
            </span>

            {Number(summary.currentBudget) > 0 && (
              <small className="budget-remaining-text">
                Remaining:{" "}
                {formatCurrency(
                  summary.budgetRemaining
                )}
              </small>
            )}
          </div>

          <div className="summary-card comparison-summary-card">
            <p>
              This Month vs Last Month
            </p>

            <h2>
              {formatCurrency(
                summary.currentMonthExpense
              )}
            </h2>

            <span
              className={getExpenseComparisonClass()}
            >
              {getExpenseComparisonText()}
            </span>

            <small className="comparison-previous">
              Last month:{" "}
              {formatCurrency(
                summary.previousMonthExpense
              )}
            </small>
          </div>
        </section>

        <section className="budget-progress-card">
  <div className="budget-progress-header">
    <div>
      <h2>Monthly Budget Progress</h2>

      <p>
        Track how much of your current budget has been used.
      </p>
    </div>

    <strong>
      {Number(summary.budgetUsed || 0).toFixed(1)}%
    </strong>
  </div>

  <div className="budget-progress-details">
    <div>
      <span>Budget</span>

      <strong>
        {formatCurrency(summary.currentBudget)}
      </strong>
    </div>

    <div>
      <span>Spent</span>

      <strong className="negative">
        {formatCurrency(summary.currentMonthExpense)}
      </strong>
    </div>

    <div>
      <span>Remaining</span>

      <strong
        className={
          Number(summary.budgetRemaining) >= 0
            ? "positive"
            : "negative"
        }
      >
        {formatCurrency(summary.budgetRemaining)}
      </strong>
    </div>
  </div>

  <div className="budget-progress-track">
    <div
      className={
        Number(summary.budgetUsed) >= 100
          ? "budget-progress-fill budget-progress-danger"
          : Number(summary.budgetUsed) >= 80
            ? "budget-progress-fill budget-progress-warning"
            : "budget-progress-fill budget-progress-safe"
      }
      style={{
        width: `${Math.min(
          Math.max(Number(summary.budgetUsed || 0), 0),
          100
        )}%`,
      }}
    />
  </div>

  <div
    className={
      Number(summary.currentBudget) <= 0
        ? "budget-progress-message"
        : Number(summary.budgetUsed) >= 100
          ? "budget-progress-message budget-message-danger"
          : Number(summary.budgetUsed) >= 80
            ? "budget-progress-message budget-message-warning"
            : "budget-progress-message budget-message-safe"
    }
  >
    {Number(summary.currentBudget) <= 0
      ? "Set a monthly budget to start tracking your progress."
      : Number(summary.budgetUsed) >= 100
        ? "Budget exceeded! Consider reducing your spending."
        : Number(summary.budgetUsed) >= 80
          ? "Warning: You have used most of your monthly budget."
          : "You are currently within your monthly budget."}
  </div>
</section>

        <section className="dashboard-content">
          <div className="chart-box">
            <h3>Expense by Category</h3>

            {expenses.length > 0 ? (
              <ExpensePieChart 
                expenses={expenses}
              />
            ) : (
              <div className="dashboard-empty">
                <p>
                  No expense data available.
                </p>
              </div>
            )}
          </div>

          <div className="chart-box income-expense-chart-box">
            <div className="dashboard-chart-heading">
              <div>
                <h3>Income vs Expense</h3>

                <p>
                  Comparison of your total financial
                  activity
                </p>
              </div>
            </div>

            <IncomeExpenseBarChart
              totalIncome={summary.totalIncome}
              totalExpense={summary.totalExpense}
            />
          </div>

          <div className="recent-box">
            <h3>Recent Transactions</h3>

            {recentTransactions.length === 0 ? (
              <div className="dashboard-empty">
                <p>
                  No recent transactions found.
                </p>
              </div>
            ) : (
              recentTransactions.map(
                (transaction) => (
                  <div
                    className="transaction"
                    key={`${transaction.transaction_type}-${transaction.id}`}
                  >
                    <div>
                      <strong>
                        {transaction.title}
                      </strong>

                      <small>
                        {transaction.category} ·{" "}
                        {transaction.transaction_date
                          ? new Date(
                              transaction.transaction_date
                            ).toLocaleDateString()
                          : "-"}
                      </small>
                    </div>

                    <b
                      className={
                        transaction.transaction_type ===
                        "income"
                          ? "positive"
                          : "negative"
                      }
                    >
                      {transaction.transaction_type ===
                      "income"
                        ? "+"
                        : "-"}

                      {formatCurrency(
                        transaction.amount
                      )}
                    </b>
                  </div>
                )
              )
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;