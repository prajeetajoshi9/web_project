import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  Ban,
  BarChart3,
  Bell,
  CircleDollarSign,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings as SettingsIcon,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/adminDashboard.css";
import Logo from "../../assets/logo.png";

function Dashboard() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] =
  useState(false);

  const savedUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [summary, setSummary] = useState({
    totalUsers: 0,
    activeUsers: 0,
    blockedUsers: 0,
    totalIncome: 0,
    totalExpense: 0,
  });

  const [recentUsers, setRecentUsers] = useState([]);
  const [unreadNotifications, setUnreadNotifications] =
  useState(0);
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

    const selected =
      currencyDetails[currency] ||
      currencyDetails.NPR;

    const formattedAmount = Number(
      amount || 0
    ).toLocaleString(selected.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return `${selected.symbol} ${formattedAmount}`;
  };

  useEffect(() => {
    const loadAdminDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
  
        if (!token) {
          navigate("/login");
          return;
        }
  
        const response = await API.get(
          "/admin/dashboard"
        );
  
        const data =
          response.data.summary || {};
  
        setSummary({
          totalUsers: Number(
            data.totalUsers || 0
          ),
          activeUsers: Number(
            data.activeUsers || 0
          ),
          blockedUsers: Number(
            data.blockedUsers || 0
          ),
          totalIncome: Number(
            data.totalIncome || 0
          ),
          totalExpense: Number(
            data.totalExpense || 0
          ),
        });
  
        setRecentUsers(
          response.data.recentUsers || []
        );
  
        const notificationResponse =
          await API.get(
            "/admin/notifications"
          );
  
        const notifications =
          notificationResponse.data.notifications || [];
  
        const unreadCount =
          notifications.filter(
            (notification) =>
              !notification.is_read
          ).length;
  
        setUnreadNotifications(unreadCount);
      } catch (error) {
        const message =
          error.response?.data?.message ||
          "Failed to load admin dashboard";
  
        toast.error(message);
  
        if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };
  
    loadAdminDashboard();
  }, [navigate]);
  
  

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

  const netActivity =
    Number(summary.totalIncome) -
    Number(summary.totalExpense);

  if (loading) {
    return (
      <div className="admin-dashboard-loading">
        <div className="admin-loader" />

        <h2>Loading admin dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-page">
      <header className="admin-mobile-header">
  <div className="admin-mobile-brand">
    <img
      src={Logo}
      alt="BudgetBuddy"
    />

    <div>
      <strong>BudgetBuddy</strong>
      <span>Admin Panel</span>
    </div>
  </div>

  <button
    type="button"
    className="admin-mobile-menu-button"
    onClick={() => setSidebarOpen(true)}
    aria-label="Open admin navigation"
  >
    <Menu size={24} />
  </button>
</header>
<aside
  className={
    sidebarOpen
      ? "admin-sidebar admin-sidebar-open"
      : "admin-sidebar"
  }
>
  <button
    type="button"
    className="admin-sidebar-close"
    onClick={() => setSidebarOpen(false)}
    aria-label="Close admin navigation"
  >
    <X size={22} />
  </button>

  <div>
    <div className="admin-logo">
      <img
        src={Logo}
        alt="BudgetBuddy Logo"
        className="admin-logo-image"
      />

      <div className="admin-logo-text">
        <h2>BudgetBuddy</h2>
        <span>Admin Panel</span>
      </div>
    </div>

    <nav className="admin-navigation">
      <button
        type="button"
        className="admin-nav-item active"
        onClick={() => setSidebarOpen(false)}
      >
        <LayoutDashboard size={19} />
        Dashboard
      </button>

      <button
        type="button"
        className="admin-nav-item"
        onClick={() => {
          setSidebarOpen(false);
          navigate("/admin/users");
        }}
      >
        <Users size={19} />
        Manage Users
      </button>

      <button
        type="button"
        className="admin-nav-item"
        onClick={() => {
          setSidebarOpen(false);
          navigate("/admin/activity");
        }}
      >
        <Activity size={19} />
        Activity
      </button>

      <button
        type="button"
        className="admin-nav-item"
        onClick={() => {
          setSidebarOpen(false);
          navigate("/admin/notifications");
        }}
      >
        <Bell size={19} />

        <span className="admin-nav-text">
          Notifications
        </span>

        {unreadNotifications > 0 && (
          <span className="admin-notification-badge">
            {unreadNotifications > 99
              ? "99+"
              : unreadNotifications}
          </span>
        )}
      </button>

      <button
        type="button"
        className="admin-nav-item"
        onClick={() => {
          setSidebarOpen(false);
          navigate("/admin/reports");
        }}
      >
        <BarChart3 size={19} />
        Reports
      </button>

      <button
        type="button"
        className="admin-nav-item"
        onClick={() => {
          setSidebarOpen(false);
          navigate("/admin/settings");
        }}
      >
        <SettingsIcon size={19} />
        Settings
      </button>
    </nav>
  </div>

  <button
    type="button"
    className="admin-logout-button"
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
    className="admin-sidebar-overlay"
    onClick={() => setSidebarOpen(false)}
    aria-label="Close admin navigation"
  />
)}

      <main className="admin-dashboard-main">
        <header className="admin-dashboard-header">
          <div>
            <p className="admin-welcome-label">
              ADMIN DASHBOARD
            </p>

            <h1>
              Welcome, {savedUser.name || "Admin"}
            </h1>

            <p>
              Monitor users and financial activity across
              BudgetBuddy.
            </p>
          </div>

          <div className="admin-profile-card">
  {savedUser.image ? (
    <img
      src={`http://localhost:8000/uploads/${savedUser.image}`}
      alt={savedUser.name || "Admin"}
      className="admin-profile-image"
    />
  ) : (
    <div className="admin-avatar">
      {(savedUser.name || "A")
        .charAt(0)
        .toUpperCase()}
    </div>
  )}

  <div>
    <strong>
      {savedUser.name || "Admin"}
    </strong>

    <span>
      {savedUser.email || "admin@gmail.com"}
    </span>
  </div>
</div>
        </header>

        <section className="admin-summary-grid">
          <div className="admin-summary-card users-card">
            <div className="admin-summary-icon">
              <Users size={24} />
            </div>

            <div>
              <span>Total Users</span>

              <strong>
                {summary.totalUsers}
              </strong>

              <small>
                Registered user accounts
              </small>
            </div>
          </div>

          <div className="admin-summary-card active-users-card">
            <div className="admin-summary-icon">
              <UserCheck size={24} />
            </div>

            <div>
              <span>Active Users</span>

              <strong>
                {summary.activeUsers}
              </strong>

              <small>
                Users with active access
              </small>
            </div>
          </div>

          <div className="admin-summary-card blocked-users-card">
            <div className="admin-summary-icon">
              <Ban size={24} />
            </div>

            <div>
              <span>Blocked Users</span>

              <strong>
                {summary.blockedUsers}
              </strong>

              <small>
                Users currently blocked
              </small>
            </div>
          </div>

          <div className="admin-summary-card income-card">
            <div className="admin-summary-icon">
              <TrendingUp size={24} />
            </div>

            <div>
              <span>Total Income Activity</span>

              <strong>
                {formatCurrency(
                  summary.totalIncome
                )}
              </strong>

              <small>
                Income recorded by all users
              </small>
            </div>
          </div>

          <div className="admin-summary-card expense-card">
            <div className="admin-summary-icon">
              <TrendingDown size={24} />
            </div>

            <div>
              <span>Total Expense Activity</span>

              <strong>
                {formatCurrency(
                  summary.totalExpense
                )}
              </strong>

              <small>
                Expenses recorded by all users
              </small>
            </div>
          </div>

          <div className="admin-summary-card net-card">
            <div className="admin-summary-icon">
              <CircleDollarSign size={24} />
            </div>

            <div>
              <span>Net Financial Activity</span>

              <strong
                className={
                  netActivity >= 0
                    ? "admin-positive"
                    : "admin-negative"
                }
              >
                {formatCurrency(netActivity)}
              </strong>

              <small>
                Total income minus expenses
              </small>
            </div>
          </div>
        </section>

        <section className="admin-users-section">
          <div className="admin-section-heading">
            <div>
              <h2>Recently Registered Users</h2>

              <p>
                The five newest BudgetBuddy accounts.
              </p>
            </div>

            <span className="admin-user-count">
              {recentUsers.length} user(s)
            </span>
          </div>

          {recentUsers.length === 0 ? (
            <div className="admin-empty-state">
              <Users size={48} />

              <h3>No users found</h3>

              <p>
                Newly registered users will appear here.
              </p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-users-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Contact</th>
                    <th>Status</th>
                    <th>Joined</th>
                  </tr>
                </thead>

                <tbody>
                  {recentUsers.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="admin-user-info">
                          {user.image ? (
                            <img
                              src={`http://localhost:8000/uploads/${user.image}`}
                              alt={user.name}
                            />
                          ) : (
                            <div className="admin-user-avatar">
                              {(user.name || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                          )}

                          <div>
                            <strong>
                              {user.name}
                            </strong>

                            <span>
                              {user.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        {user.contact ||
                          "Not provided"}
                      </td>

                      <td>
                        <span
                          className={
                            user.is_blocked
                              ? "admin-status blocked"
                              : "admin-status active"
                          }
                        >
                          {user.is_blocked
                            ? "Blocked"
                            : "Active"}
                        </span>
                      </td>

                      <td>
                        {user.created_at
                          ? new Date(
                              user.created_at
                            ).toLocaleDateString()
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;