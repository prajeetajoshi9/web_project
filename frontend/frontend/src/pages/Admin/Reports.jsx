import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  BarChart3,
  Download,
  PieChart as PieChartIcon,
  Search,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { toast } from "react-toastify";

import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";

import {
  Bar,
  Pie,
} from "react-chartjs-2";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import API from "../../service/Api";
import "../../styles/adminReports.css";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

function AdminReports() {
  const navigate = useNavigate();

  const savedUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const selectedCurrency =
    savedUser.currency || "NPR";

  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netActivity: 0,
  });

  const [incomeByCategory, setIncomeByCategory] =
    useState([]);

  const [expenseByCategory, setExpenseByCategory] =
    useState([]);

  const [monthlyIncome, setMonthlyIncome] =
    useState([]);

  const [monthlyExpense, setMonthlyExpense] =
    useState([]);

  const [userActivity, setUserActivity] =
    useState([]);

  const [searchText, setSearchText] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadReports = async () => {
      try {
        const response = await API.get(
          "/admin/reports"
        );

        if (cancelled) {
          return;
        }

        const summaryData =
          response.data.summary || {};

        setSummary({
          totalIncome: Number(
            summaryData.totalIncome || 0
          ),
          totalExpense: Number(
            summaryData.totalExpense || 0
          ),
          netActivity: Number(
            summaryData.netActivity || 0
          ),
        });

        setIncomeByCategory(
          response.data.incomeByCategory || []
        );

        setExpenseByCategory(
          response.data.expenseByCategory || []
        );

        setMonthlyIncome(
          response.data.monthlyIncome || []
        );

        setMonthlyExpense(
          response.data.monthlyExpense || []
        );

        setUserActivity(
          response.data.userActivity || []
        );
      } catch (error) {
        if (cancelled) {
          return;
        }

        toast.error(
          error.response?.data?.message ||
            "Failed to load admin reports"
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

    loadReports();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const formatCurrency = (amount) => {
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
      currencyDetails[selectedCurrency] ||
      currencyDetails.NPR;

    const formattedAmount = Number(
      amount || 0
    ).toLocaleString(selected.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return `${selected.symbol} ${formattedAmount}`;
  };

  const formatPdfCurrency = (amount) => {
    const symbols = {
      NPR: "Rs.",
      USD: "$",
      INR: "INR",
      EUR: "EUR",
    };

    return `${symbols[selectedCurrency] || "Rs."} ${Number(
      amount || 0
    ).toFixed(2)}`;
  };

  const filteredUserActivity = useMemo(() => {
    const searchValue = searchText
      .trim()
      .toLowerCase();

    return userActivity.filter((user) => {
      const name = String(
        user.name || ""
      ).toLowerCase();

      const email = String(
        user.email || ""
      ).toLowerCase();

      return (
        !searchValue ||
        name.includes(searchValue) ||
        email.includes(searchValue)
      );
    });
  }, [userActivity, searchText]);

  const allMonths = useMemo(() => {
    return Array.from(
      new Set([
        ...monthlyIncome.map(
          (item) => item.month
        ),
        ...monthlyExpense.map(
          (item) => item.month
        ),
      ])
    )
      .filter(Boolean)
      .sort();
  }, [monthlyIncome, monthlyExpense]);

  const monthlyChartData = {
    labels: allMonths,

    datasets: [
      {
        label: "Income",
        data: allMonths.map((month) => {
          const item = monthlyIncome.find(
            (entry) =>
              entry.month === month
          );

          return Number(item?.total || 0);
        }),
        backgroundColor: "#22c55e",
        borderRadius: 8,
      },

      {
        label: "Expense",
        data: allMonths.map((month) => {
          const item = monthlyExpense.find(
            (entry) =>
              entry.month === month
          );

          return Number(item?.total || 0);
        }),
        backgroundColor: "#ef4444",
        borderRadius: 8,
      },
    ],
  };

  const incomeCategoryData = {
    labels: incomeByCategory.map(
      (item) =>
        item.category || "Other"
    ),

    datasets: [
      {
        data: incomeByCategory.map(
          (item) =>
            Number(item.total || 0)
        ),

        backgroundColor: [
          "#22c55e",
          "#16a34a",
          "#4ade80",
          "#15803d",
          "#86efac",
        ],
      },
    ],
  };

  const expenseCategoryData = {
    labels: expenseByCategory.map(
      (item) =>
        item.category || "Other"
    ),

    datasets: [
      {
        data: expenseByCategory.map(
          (item) =>
            Number(item.total || 0)
        ),

        backgroundColor: [
          "#ef4444",
          "#f59e0b",
          "#7c5cff",
          "#06b6d4",
          "#ec4899",
          "#14b8a6",
        ],
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        position: "top",
      },
    },

    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        position: "bottom",
      },
    },
  };

  const downloadCSV = () => {
    try {
      if (userActivity.length === 0) {
        toast.error(
          "No user activity available to export"
        );

        return;
      }

      const headers = [
        "User",
        "Email",
        `Total Income (${selectedCurrency})`,
        `Total Expense (${selectedCurrency})`,
        `Net Activity (${selectedCurrency})`,
      ];

      const rows = userActivity.map((user) => {
        const totalIncome = Number(
          user.totalIncome || 0
        );

        const totalExpense = Number(
          user.totalExpense || 0
        );

        const netActivity =
          totalIncome - totalExpense;

        return [
          user.name || "",
          user.email || "",
          totalIncome.toFixed(2),
          totalExpense.toFixed(2),
          netActivity.toFixed(2),
        ];
      });

      const escapeCSV = (value) =>
        `"${String(value ?? "").replace(
          /"/g,
          '""'
        )}"`;

      const csvContent = [
        headers
          .map(escapeCSV)
          .join(","),

        ...rows.map((row) =>
          row
            .map(escapeCSV)
            .join(",")
        ),
      ].join("\n");

      const blob = new Blob(
        ["\uFEFF", csvContent],
        {
          type: "text/csv;charset=utf-8;",
        }
      );

      const url =
        URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = url;
      link.download =
        "BudgetBuddy-Admin-Reports.csv";

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      URL.revokeObjectURL(url);

      toast.success(
        "Admin report downloaded successfully"
      );
    } catch (error) {
      toast.error(
        error.message ||
          "Failed to download admin report"
      );
    }
  };

  const downloadPDF = () => {
    try {
      if (userActivity.length === 0) {
        toast.error(
          "No user activity available to export"
        );

        return;
      }

      const doc = new jsPDF({
        orientation: "landscape",
      });

      doc.setFontSize(20);

      doc.text(
        "BudgetBuddy Admin Report",
        14,
        18
      );

      doc.setFontSize(11);

      doc.text(
        `Generated: ${new Date().toLocaleString()}`,
        14,
        28
      );

      doc.setFontSize(13);

      doc.text(
        `Total Income: ${formatPdfCurrency(
          summary.totalIncome
        )}`,
        14,
        42
      );

      doc.text(
        `Total Expense: ${formatPdfCurrency(
          summary.totalExpense
        )}`,
        14,
        50
      );

      doc.text(
        `Net Activity: ${formatPdfCurrency(
          summary.netActivity
        )}`,
        14,
        58
      );

      const tableRows =
        userActivity.map((user) => {
          const totalIncome = Number(
            user.totalIncome || 0
          );

          const totalExpense = Number(
            user.totalExpense || 0
          );

          const net =
            totalIncome - totalExpense;

          return [
            user.name || "-",
            user.email || "-",
            formatPdfCurrency(totalIncome),
            formatPdfCurrency(totalExpense),
            formatPdfCurrency(net),
          ];
        });

      autoTable(doc, {
        startY: 70,

        head: [
          [
            "User",
            "Email",
            "Total Income",
            "Total Expense",
            "Net Activity",
          ],
        ],

        body: tableRows,

        styles: {
          fontSize: 8,
          cellPadding: 3,
        },

        headStyles: {
          fillColor: [124, 92, 255],
          textColor: [255, 255, 255],
        },

        alternateRowStyles: {
          fillColor: [245, 247, 250],
        },
      });

      doc.save(
        "BudgetBuddy-Admin-Report.pdf"
      );

      toast.success(
        "PDF report downloaded successfully"
      );
    } catch (error) {
      toast.error(
        error.message ||
          "Failed to download PDF report"
      );
    }
  };

  if (loading) {
    return (
      <div className="admin-reports-loading">
        <div className="admin-reports-loader" />

        <h2>Loading admin reports...</h2>
      </div>
    );
  }

  return (
    <div className="admin-reports-layout">
      <main className="admin-reports-main">
        <header className="admin-reports-header">
          <div>
            <button
              type="button"
              className="admin-reports-back"
              onClick={() =>
                navigate("/admin/dashboard")
              }
              aria-label="Back to Dashboard"
              title="Back to Dashboard"
            >
              <ArrowLeft size={18} />
            </button>

            <p className="admin-reports-label">
              ANALYTICS
            </p>

            <h1>Admin Reports</h1>

            <p>
              Review system-wide income,
              expenses, categories and user
              financial activity.
            </p>
          </div>

          <div className="admin-reports-download-actions">
            <button
              type="button"
              className="admin-reports-download"
              onClick={downloadCSV}
              disabled={
                userActivity.length === 0
              }
            >
              <Download size={18} />
              Download CSV
            </button>

            <button
              type="button"
              className="admin-reports-download"
              onClick={downloadPDF}
              disabled={
                userActivity.length === 0
              }
            >
              <Download size={18} />
              Download PDF
            </button>
          </div>
        </header>

        <section className="admin-reports-summary">
          <div className="admin-report-summary-card income">
            <TrendingUp size={25} />

            <div>
              <span>Total Income</span>

              <strong>
                {formatCurrency(
                  summary.totalIncome
                )}
              </strong>
            </div>
          </div>

          <div className="admin-report-summary-card expense">
            <TrendingDown size={25} />

            <div>
              <span>Total Expense</span>

              <strong>
                {formatCurrency(
                  summary.totalExpense
                )}
              </strong>
            </div>
          </div>

          <div className="admin-report-summary-card net">
            <Wallet size={25} />

            <div>
              <span>Net Activity</span>

              <strong>
                {formatCurrency(
                  summary.netActivity
                )}
              </strong>
            </div>
          </div>
        </section>

        <section className="admin-reports-charts">
          <div className="admin-report-chart-card monthly">
            <div className="admin-report-chart-heading">
              <BarChart3 size={21} />

              <div>
                <h2>
                  Monthly Income vs Expense
                </h2>

                <p>
                  System-wide monthly comparison
                </p>
              </div>
            </div>

            <div className="admin-report-chart-area">
              {allMonths.length > 0 ? (
                <Bar
                  data={monthlyChartData}
                  options={barChartOptions}
                />
              ) : (
                <div className="admin-report-chart-empty">
                  No monthly data available.
                </div>
              )}
            </div>
          </div>

          <div className="admin-report-chart-card">
            <div className="admin-report-chart-heading">
              <PieChartIcon size={21} />

              <div>
                <h2>Income by Category</h2>

                <p>Income distribution</p>
              </div>
            </div>

            <div className="admin-report-chart-area">
              {incomeByCategory.length > 0 ? (
                <Pie
                  data={incomeCategoryData}
                  options={pieChartOptions}
                />
              ) : (
                <div className="admin-report-chart-empty">
                  No income category data.
                </div>
              )}
            </div>
          </div>

          <div className="admin-report-chart-card">
            <div className="admin-report-chart-heading">
              <PieChartIcon size={21} />

              <div>
                <h2>Expense by Category</h2>

                <p>Expense distribution</p>
              </div>
            </div>

            <div className="admin-report-chart-area">
              {expenseByCategory.length > 0 ? (
                <Pie
                  data={expenseCategoryData}
                  options={pieChartOptions}
                />
              ) : (
                <div className="admin-report-chart-empty">
                  No expense category data.
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="admin-report-users-card">
          <div className="admin-report-users-heading">
            <div>
              <h2>User Financial Activity</h2>

              <p>
                Income and expense totals per user
              </p>
            </div>

            <div className="admin-report-user-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search user or email"
                value={searchText}
                onChange={(event) =>
                  setSearchText(
                    event.target.value
                  )
                }
              />
            </div>
          </div>

          {filteredUserActivity.length === 0 ? (
            <div className="admin-report-users-empty">
              No matching users found.
            </div>
          ) : (
            <div className="admin-report-users-table-wrapper">
              <table className="admin-report-users-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Total Income</th>
                    <th>Total Expense</th>
                    <th>Net Activity</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUserActivity.map(
                    (user) => {
                      const totalIncome = Number(
                        user.totalIncome || 0
                      );

                      const totalExpense = Number(
                        user.totalExpense || 0
                      );

                      const net =
                        totalIncome -
                        totalExpense;

                      return (
                        <tr key={user.id}>
                          <td>
                            <strong>
                              {user.name ||
                                "Unnamed User"}
                            </strong>

                            <span>
                              {user.email || "-"}
                            </span>
                          </td>

                          <td className="admin-report-income-value">
                            {formatCurrency(
                              totalIncome
                            )}
                          </td>

                          <td className="admin-report-expense-value">
                            {formatCurrency(
                              totalExpense
                            )}
                          </td>

                          <td
                            className={
                              net >= 0
                                ? "admin-report-income-value"
                                : "admin-report-expense-value"
                            }
                          >
                            {formatCurrency(net)}
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminReports;