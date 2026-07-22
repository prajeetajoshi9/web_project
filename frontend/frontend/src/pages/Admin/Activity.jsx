import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  Activity,
  ArrowLeft,
  ReceiptText,
  Search,
  TrendingDown,
  TrendingUp,
  UserPlus,
} from "lucide-react";

import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/adminActivity.css";

function ActivityPage() {
  const navigate = useNavigate();

  const [activities, setActivities] =
    useState([]);
  const [loading, setLoading] =
    useState(true);
  const [searchText, setSearchText] =
    useState("");
  const [typeFilter, setTypeFilter] =
    useState("all");

  useEffect(() => {
    let cancelled = false;

    const loadActivities = async () => {
      try {
        const response = await API.get(
          "/admin/activity"
        );

        if (cancelled) {
          return;
        }

        setActivities(
          response.data.activities || []
        );
      } catch (error) {
        if (cancelled) {
          return;
        }

        toast.error(
          error.response?.data?.message ||
            "Failed to load activities"
        );

        if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          navigate("/login");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadActivities();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const filteredActivities = useMemo(() => {
    const searchValue = searchText
      .trim()
      .toLowerCase();

    return activities.filter((item) => {
      const title = String(
        item.title || ""
      ).toLowerCase();

      const message = String(
        item.message || ""
      ).toLowerCase();

      const userName = String(
        item.userName || ""
      ).toLowerCase();

      const userEmail = String(
        item.userEmail || ""
      ).toLowerCase();

      const category = String(
        item.category || ""
      ).toLowerCase();

      const matchesSearch =
        !searchValue ||
        title.includes(searchValue) ||
        message.includes(searchValue) ||
        userName.includes(searchValue) ||
        userEmail.includes(searchValue) ||
        category.includes(searchValue);

      const matchesType =
        typeFilter === "all" ||
        item.type === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [
    activities,
    searchText,
    typeFilter,
  ]);

  const getActivityIcon = (type) => {
    if (type === "user_registered") {
      return <UserPlus size={20} />;
    }

    if (type === "income_added") {
      return <TrendingUp size={20} />;
    }

    if (type === "expense_added") {
      return <TrendingDown size={20} />;
    }

    return <Activity size={20} />;
  };

  const getActivityClass = (type) => {
    if (type === "user_registered") {
      return "activity-registration";
    }

    if (type === "income_added") {
      return "activity-income";
    }

    if (type === "expense_added") {
      return "activity-expense";
    }

    return "activity-default";
  };

  const formatAmount = (amount) => {
    return `Rs. ${Number(
      amount || 0
    ).toLocaleString("en-NP", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  if (loading) {
    return (
      <div className="admin-activity-loading">
        <div className="admin-activity-loader" />

        <h2>Loading activities...</h2>
      </div>
    );
  }

  return (
    <div className="admin-activity-layout">
      <main className="admin-activity-main">
        <header className="admin-activity-header">
          <button
            type="button"
            className="admin-activity-back"
            onClick={() =>
              navigate("/admin/dashboard")
            }
            aria-label="Back to Dashboard"
            title="Back to Dashboard"
          >
            <ArrowLeft size={18} />
          </button>

          <p className="admin-activity-label">
            SYSTEM ACTIVITY
          </p>

          <h1>Activity History</h1>

          <p>
            Review recent registrations, income
            records and expense records.
          </p>
        </header>

        <section className="admin-activity-toolbar">
          <div className="admin-activity-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search user, email, title or category"
              value={searchText}
              onChange={(event) =>
                setSearchText(
                  event.target.value
                )
              }
            />
          </div>

          <select
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(
                event.target.value
              )
            }
          >
            <option value="all">
              All activities
            </option>

            <option value="user_registered">
              User registrations
            </option>

            <option value="income_added">
              Income activities
            </option>

            <option value="expense_added">
              Expense activities
            </option>
          </select>
        </section>

        <section className="admin-activity-section">
          <div className="admin-activity-section-heading">
            <div>
              <h2>Recent Activity</h2>

              <p>
                {filteredActivities.length}{" "}
                activity record(s)
              </p>
            </div>

            <ReceiptText size={22} />
          </div>

          {filteredActivities.length === 0 ? (
            <div className="admin-activity-empty">
              <Activity size={48} />

              <h3>No activity found</h3>

              <p>
                No activity matches the selected
                search or filter.
              </p>
            </div>
          ) : (
            <div className="admin-activity-list">
              {filteredActivities.map(
                (item) => (
                  <article
                    key={item.id}
                    className={`admin-activity-card ${getActivityClass(
                      item.type
                    )}`}
                  >
                    <div className="admin-activity-icon">
                      {getActivityIcon(
                        item.type
                      )}
                    </div>

                    <div className="admin-activity-content">
                      <div className="admin-activity-title-row">
                        <div>
                          <h3>
                            {item.title ||
                              "Activity"}
                          </h3>

                          <p>
                            {item.message ||
                              "No details available."}
                          </p>
                        </div>

                        <time>
                          {item.activityDate
                            ? new Date(
                                item.activityDate
                              ).toLocaleString()
                            : "-"}
                        </time>
                      </div>

                      <div className="admin-activity-details">
                        <span>
                          <strong>User:</strong>{" "}
                          {item.userName || "-"}
                        </span>

                        <span>
                          <strong>Email:</strong>{" "}
                          {item.userEmail || "-"}
                        </span>

                        {item.category && (
                          <span>
                            <strong>
                              Category:
                            </strong>{" "}
                            {item.category}
                          </span>
                        )}

                        {item.amount !== null &&
                          item.amount !==
                            undefined && (
                            <span>
                              <strong>
                                Amount:
                              </strong>{" "}
                              {formatAmount(
                                item.amount
                              )}
                            </span>
                          )}
                      </div>
                    </div>
                  </article>
                )
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ActivityPage;