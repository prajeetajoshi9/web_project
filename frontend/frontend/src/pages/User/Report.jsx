import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Download,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import API from "../../service/Api";
import "../../styles/report.css";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Pie } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

function Report() {
  const savedUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const currentDate = new Date();

  const [month, setMonth] = useState(
    currentDate.getMonth() + 1
  );

  const [year, setYear] = useState(
    currentDate.getFullYear()
  );

  const [incomeList, setIncomeList] = useState([]);
  const [expenseList, setExpenseList] = useState([]);

  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
  });

  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const [startDate, setStartDate] = useState("");
const [endDate, setEndDate] = useState("");


  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  const formatCurrency = (value) => {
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
      value || 0
    ).toLocaleString(selected.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return `${selected.symbol} ${formattedAmount}`;
  };

  const formatPdfCurrency = (value) => {
    const currency = savedUser.currency || "NPR";

    const pdfSymbols = {
      NPR: "Rs.",
      USD: "$",
      INR: "Rs.",
      EUR: "EUR",
    };

    return `${pdfSymbols[currency] || "Rs."} ${Number(
      value || 0
    ).toFixed(2)}`;
  };

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const loadReportData = async (
    selectedMonth,
    selectedYear
  ) => {
    const response = await API.get(
      `/report/generate?month=${selectedMonth}&year=${selectedYear}`,
      getAuthConfig()
    );

    setIncomeList(response.data.income || []);
    setExpenseList(response.data.expenses || []);

    setSummary(
      response.data.summary || {
        totalIncome: 0,
        totalExpense: 0,
        balance: 0,
      }
    );
  };

  useEffect(() => {
    const loadInitialReport = async () => {
      try {
        setLoading(true);

        await loadReportData(
          currentDate.getMonth() + 1,
          currentDate.getFullYear()
        );
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to load report"
        );
      } finally {
        setLoading(false);
      }
    };

    loadInitialReport();
  }, []);

  const handleGenerateReport = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);

      await loadReportData(month, year);

      setSearchText("");
      setTypeFilter("All");
      setStartDate("");
      setEndDate("");

      toast.success("Report generated successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to generate report"
      );
    } finally {
      setLoading(false);
    }
  };

  const selectedMonth =
    months.find(
      (item) => item.value === Number(month)
    )?.label || "";

  const transactions = [
    ...incomeList.map((income) => ({
      id: `income-${income.id}`,
      title: income.title,
      category: income.category,
      date: income.income_date,
      type: "Income",
      amount: Number(income.amount || 0),
      note: income.note,
    })),

    ...expenseList.map((expense) => ({
      id: `expense-${expense.id}`,
      title: expense.title,
      category: expense.category,
      date: expense.expense_date,
      type: "Expense",
      amount: Number(expense.amount || 0),
      note: expense.note,
    })),
  ].sort(
    (first, second) =>
      new Date(second.date) - new Date(first.date)
  );

  const filteredTransactions = transactions.filter(
    (transaction) => {
      const searchValue =
        searchText.trim().toLowerCase();
  
      const title =
        transaction.title?.toLowerCase() || "";
  
      const category =
        transaction.category?.toLowerCase() || "";
  
      const note =
        transaction.note?.toLowerCase() || "";
  
      const matchesSearch =
        !searchValue ||
        title.includes(searchValue) ||
        category.includes(searchValue) ||
        note.includes(searchValue);
  
      const matchesType =
        typeFilter === "All" ||
        transaction.type === typeFilter;
  
      const transactionDate = transaction.date
        ? new Date(transaction.date)
        : null;
  
      const start = startDate
        ? new Date(`${startDate}T00:00:00`)
        : null;
  
      const end = endDate
        ? new Date(`${endDate}T23:59:59`)
        : null;
  
      const matchesStartDate =
        !start ||
        (transactionDate &&
          transactionDate >= start);
  
      const matchesEndDate =
        !end ||
        (transactionDate &&
          transactionDate <= end);
  
      return (
        matchesSearch &&
        matchesType &&
        matchesStartDate &&
        matchesEndDate
      );
    }
  );

  const barChartData = {
    labels: ["Income", "Expense"],
    datasets: [
      {
        label: "Amount",
        data: [
          summary.totalIncome,
          summary.totalExpense,
        ],
        backgroundColor: [
          "#22c55e",
          "#ef4444",
        ],
        borderRadius: 8,
      },
    ],
  };
  
  const expenseCategoryTotals = {};

expenseList.forEach((expense) => {
  expenseCategoryTotals[expense.category] =
    (expenseCategoryTotals[expense.category] || 0) +
    Number(expense.amount);
});

const pieChartData = {
  labels: Object.keys(expenseCategoryTotals),
  datasets: [
    {
      data: Object.values(expenseCategoryTotals),
      backgroundColor: [
        "#7c5cff",
        "#ef4444",
        "#22c55e",
        "#f59e0b",
        "#06b6d4",
        "#8b5cf6",
        "#ec4899",
        "#14b8a6",
      ],
    },
  ],
};

  const downloadCSV = () => {
    try {
      if (transactions.length === 0) {
        toast.error(
          "No transactions available to export"
        );
        return;
      }

      const headers = [
        "Date",
        "Title",
        "Category",
        "Type",
        "Amount",
        "Note",
      ];

      const rows = transactions.map(
        (transaction) => [
          transaction.date
            ? new Date(
                transaction.date
              ).toLocaleDateString()
            : "-",
          transaction.title || "",
          transaction.category || "",
          transaction.type || "",
          formatPdfCurrency(transaction.amount),
          transaction.note || "",
        ]
      );

      const escapeCSV = (value) =>
        `"${String(value ?? "").replace(
          /"/g,
          '""'
        )}"`;

      const csv = [
        headers.map(escapeCSV).join(","),
        ...rows.map((row) =>
          row.map(escapeCSV).join(",")
        ),
      ].join("\n");

      const blob = new Blob(
        ["\uFEFF", csv],
        {
          type: "text/csv;charset=utf-8;",
        }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download =
        `BudgetBuddy-${selectedMonth}-${year}.csv`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);

      toast.success(
        "CSV downloaded successfully"
      );
    } catch {
      toast.error(
        "Failed to download CSV"
      );
    }
  };

  const downloadPDF = () => {
    try {
      if (transactions.length === 0) {
        toast.error(
          "No transactions available to export"
        );
        return;
      }

      setDownloading(true);

      const doc = new jsPDF();

      doc.setFontSize(20);

      doc.text(
        "BudgetBuddy Financial Report",
        14,
        18
      );

      doc.setFontSize(11);

      doc.text(
        `User: ${savedUser.name || "User"}`,
        14,
        29
      );

      doc.text(
        `Period: ${selectedMonth} ${year}`,
        14,
        36
      );

      doc.text(
        `Generated: ${new Date().toLocaleString()}`,
        14,
        43
      );

      doc.setFontSize(13);

      doc.text(
        `Total Income: ${formatPdfCurrency(
          summary.totalIncome
        )}`,
        14,
        57
      );

      doc.text(
        `Total Expense: ${formatPdfCurrency(
          summary.totalExpense
        )}`,
        14,
        65
      );

      doc.text(
        `Remaining Balance: ${formatPdfCurrency(
          summary.balance
        )}`,
        14,
        73
      );

      const tableRows = transactions.map(
        (transaction) => [
          transaction.date
            ? new Date(
                transaction.date
              ).toLocaleDateString()
            : "-",
          transaction.title || "-",
          transaction.category || "-",
          transaction.type,
          formatPdfCurrency(transaction.amount),
        ]
      );

      autoTable(doc, {
        startY: 84,

        head: [
          [
            "Date",
            "Title",
            "Category",
            "Type",
            "Amount",
          ],
        ],

        body: tableRows,

        styles: {
          fontSize: 9,
          cellPadding: 3,
        },

        headStyles: {
          fillColor: [124, 92, 255],
          textColor: [255, 255, 255],
        },

        alternateRowStyles: {
          fillColor: [245, 247, 250],
        },

        columnStyles: {
          4: {
            halign: "right",
          },
        },
      });

      doc.save(
        `BudgetBuddy-${selectedMonth}-${year}.pdf`
      );

      toast.success(
        "PDF report downloaded successfully"
      );
    } catch (error) {
      toast.error(
        error.message ||
          "Failed to download PDF report"
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="report-page">
      <header className="report-header">
        <div>
          <Link
            to="/dashboard"
            className="report-back"
          >
            <ArrowLeft size={18} />
            
          </Link>

          <h1>Financial Reports</h1>

          <p>
            Review your monthly income, expenses and
            remaining balance.
          </p>
        </div>

        <div className="report-download-actions">
          <button
            type="button"
            className="report-csv-button"
            onClick={downloadCSV}
            disabled={transactions.length === 0}
          >
            <Download size={18} />
            Download CSV
          </button>

          <button
            type="button"
            className="report-download-button"
            onClick={downloadPDF}
            disabled={
              downloading ||
              transactions.length === 0
            }
          >
            <Download size={18} />

            {downloading
              ? "Downloading..."
              : "Download PDF"}
          </button>
        </div>
      </header>

      <form
        className="report-filter-card"
        onSubmit={handleGenerateReport}
      >
        <div className="report-filter-title">
          <CalendarDays size={21} />

          <div>
            <h2>Report Filter</h2>
            <p>Select a month and year.</p>
          </div>
        </div>

        <div className="report-filter-fields">
          <div>
            <label htmlFor="report-month">
              Month
            </label>

            <select
              id="report-month"
              value={month}
              onChange={(event) =>
                setMonth(Number(event.target.value))
              }
            >
              {months.map((item) => (
                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-year">
              Year
            </label>

            <input
              id="report-year"
              type="number"
              min="2000"
              max={currentDate.getFullYear() + 20}
              value={year}
              onChange={(event) =>
                setYear(Number(event.target.value))
              }
            />
          </div>

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Loading..."
              : "Generate Report"}
          </button>
        </div>
      </form>

      <section className="report-summary-grid">
        <div className="report-summary-card income-report-card">
          <TrendingUp size={24} />

          <div>
            <span>Total Income</span>

            <strong>
              {formatCurrency(summary.totalIncome)}
            </strong>
          </div>
        </div>

        <section className="report-charts">
  <div className="report-chart-card">
    <h3>Income vs Expense</h3>
    <Bar data={barChartData} />
  </div>

  <div className="report-chart-card">
    <h3>Expense by Category</h3>
    {expenseList.length > 0 ? (
  <Pie data={pieChartData} />
) : (
  <div className="report-chart-empty">
    No expense category data available.
  </div>
)}
  </div>
</section>

        <div className="report-summary-card expense-report-card">
          <TrendingDown size={24} />

          <div>
            <span>Total Expense</span>

            <strong>
              {formatCurrency(summary.totalExpense)}
            </strong>
          </div>
        </div>

        <div className="report-summary-card balance-report-card">
          <Wallet size={24} />

          <div>
            <span>Remaining Balance</span>

            <strong>
              {formatCurrency(summary.balance)}
            </strong>
          </div>
        </div>
      </section>

      <section className="report-table-card">
        <div className="report-table-heading">
          <div>
            <h2>
              {selectedMonth} {year} Transactions
            </h2>

            <p>
              {filteredTransactions.length} transaction
              record(s)
            </p>
          </div>

          <div className="report-search-controls">
            <input
              type="text"
              placeholder="Search title, category or note"
              value={searchText}
              onChange={(event) =>
                setSearchText(event.target.value)
              }
            />
            <input
  type="date"
  value={startDate}
  onChange={(event) =>
    setStartDate(event.target.value)
  }
/>

<input
  type="date"
  value={endDate}
  min={startDate || undefined}
  onChange={(event) =>
    setEndDate(event.target.value)
  }
/>
<button
  type="button"
  className="report-clear-filter"
  onClick={() => {
    setSearchText("");
    setTypeFilter("All");
    setStartDate("");
    setEndDate("");
  }}
>
  Clear Filters
</button>

            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value)
              }
            >
              <option value="All">
                All transactions
              </option>

              <option value="Income">
                Income only
              </option>

              <option value="Expense">
                Expense only
              </option>
            </select>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="report-empty">
            <CalendarDays size={44} />

            <h3>
              {transactions.length === 0
                ? "No transactions found"
                : "No matching transactions"}
            </h3>

            <p>
              {transactions.length === 0
                ? "There are no income or expense records for this period."
                : "No transactions match the selected search or filter."}
            </p>
          </div>
        ) : (
          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map(
                  (transaction) => (
                    <tr key={transaction.id}>
                      <td>
                        <strong>
                          {transaction.title}
                        </strong>

                        {transaction.note && (
                          <small>
                            {transaction.note}
                          </small>
                        )}
                      </td>

                      <td>
                        {transaction.category}
                      </td>

                      <td>
                        {transaction.date
                          ? new Date(
                              transaction.date
                            ).toLocaleDateString()
                          : "-"}
                      </td>

                      <td>
                        <span
                          className={
                            transaction.type === "Income"
                              ? "report-income-badge"
                              : "report-expense-badge"
                          }
                        >
                          {transaction.type}
                        </span>
                      </td>

                      <td
                        className={
                          transaction.type === "Income"
                            ? "report-income-amount"
                            : "report-expense-amount"
                        }
                      >
                        {transaction.type === "Income"
                          ? "+"
                          : "-"}

                        {formatCurrency(
                          transaction.amount
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Report; 