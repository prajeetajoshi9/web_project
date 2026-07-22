import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Plus,
  Trash2,
  TrendingDown,
  Search
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/expense.css";

function Expense() {
  const savedUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [expenseList, setExpenseList] = useState([]);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  const [note, setNote] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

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

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const fetchExpenses = async () => {
    try {
      const response = await API.get(
        "/expense/getAll",
        getAuthConfig()
      );

      setExpenseList(
        response.data.expenses || []
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load expense records"
      );
    }
  };

  useEffect(() => {
    const loadExpenses = async () => {
      try {
        const token = localStorage.getItem("token");
  
        const response = await API.get(
          "/expense/getAll",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
  
        setExpenseList(
          response.data.expenses || []
        );
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to load expense records"
        );
      }
    };
  
    loadExpenses();
  }, []);
  

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("");
    setExpenseDate("");
    setNote("");
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
  
    if (
      !title.trim() ||
      !amount ||
      !category ||
      !expenseDate
    ) {
      toast.error(
        "Please fill in all required fields"
      );
      return;
    }
  
    if (Number(amount) <= 0) {
      toast.error(
        "Amount must be greater than zero"
      );
      return;
    }
  
    const expenseData = {
      title: title.trim(),
      amount: Number(amount),
      category,
      expenseDate,
      note: note.trim(),
    };
  
    try {
      setLoading(true);
  
      let response;
  
      if (editingId) {
        response = await API.put(
          `/expense/update/${editingId}`,
          expenseData,
          getAuthConfig()
        );
  
        toast.success(
          response.data.message ||
            "Expense updated successfully"
        );
      } else {
        response = await API.post(
          "/expense/create",
          expenseData,
          getAuthConfig()
        );
  
        toast.success(
          response.data.message ||
            "Expense added successfully"
        );
      }
  
      const budgetStatus =
        response.data.budgetStatus;
  
      if (budgetStatus?.exceeded) {
        toast.error(
          `Budget exceeded! You have spent ${formatCurrency(
            budgetStatus.totalExpense
          )} from a budget of ${formatCurrency(
            budgetStatus.currentBudget
          )}.`,
          {
            autoClose: 6000,
          }
        );
      } else if (budgetStatus?.warning) {
        toast.warning(
          `Budget warning: You have used ${Number(
            budgetStatus.percentageUsed || 0
          ).toFixed(1)}% of your monthly budget.`,
          {
            autoClose: 5000,
          }
        );
      }
  
      resetForm();
      await fetchExpenses();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to save expense"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (expense) => {
    setEditingId(expense.id);
    setTitle(expense.title || "");
    setAmount(expense.amount || "");
    setCategory(expense.category || "");

    setExpenseDate(
      expense.expense_date
        ? expense.expense_date.split("T")[0]
        : ""
    );

    setNote(expense.note || "");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );
  
    if (!confirmed) {
      return;
    }
  
    try {
      const response = await API.delete(
        `/expense/delete/${id}`,
        getAuthConfig()
      );
  
      toast.success(
        response.data.message ||
          "Expense deleted successfully"
      );
  
      const budgetStatus =
        response.data.budgetStatus;
  
      if (budgetStatus?.warning) {
        toast.warning(
          `You are still using ${Number(
            budgetStatus.percentageUsed || 0
          ).toFixed(1)}% of your monthly budget.`
        );
      }
  
      if (editingId === id) {
        resetForm();
      }
  
      await fetchExpenses();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete expense"
      );
    }
  };

  const totalExpense = expenseList.reduce(
    (total, expense) =>
      total + Number(expense.amount || 0),
    0
  );

  const filteredExpenses = expenseList.filter(
    (expense) => {
      const searchText = search
        .trim()
        .toLowerCase();

      if (!searchText) {
        return true;
      }

      const expenseTitle = String(
        expense.title || ""
      ).toLowerCase();

      const expenseCategory = String(
        expense.category || ""
      ).toLowerCase();

      const expenseNote = String(
        expense.note || ""
      ).toLowerCase();

      const expenseAmount = String(
        expense.amount || ""
      ).toLowerCase();

      const expenseDateText = expense.expense_date
        ? new Date(
            expense.expense_date
          ).toLocaleDateString()
        : "";

      return (
        expenseTitle.includes(searchText) ||
        expenseCategory.includes(searchText) ||
        expenseNote.includes(searchText) ||
        expenseAmount.includes(searchText) ||
        expenseDateText
          .toLowerCase()
          .includes(searchText)
      );
    }
  );

  return (
    <div className="expense-page">
      <header className="expense-header">
        <div>
          <Link
            to="/dashboard"
            className="expense-back"
          >
            <ArrowLeft size={18} />
          
          </Link>

          <h1>Expense Management</h1>

          <p>
            Add, view, update and delete your expense
            records.
          </p>
        </div>

        <div className="expense-total-card">
          <TrendingDown size={24} />

          <div>
            <span>Total Expense</span>

            <strong>
              {formatCurrency(totalExpense)}
            </strong>
          </div>
        </div>
      </header>

      <section className="expense-layout">
        <form
          className="expense-form-card"
          onSubmit={handleSubmit}
        >
          <div className="expense-card-title">
            <Plus size={21} />

            <div>
              <h2>
                {editingId
                  ? "Update Expense"
                  : "Add New Expense"}
              </h2>

              <p>
                Enter the expense information below.
              </p>
            </div>
          </div>

          <label htmlFor="expense-title">
            Expense Title *
          </label>

          <input
            id="expense-title"
            type="text"
            placeholder="Example: Grocery Shopping"
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
          />

          <label htmlFor="expense-amount">
            Amount *
          </label>

          <input
            id="expense-amount"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter amount"
            value={amount}
            onChange={(event) =>
              setAmount(event.target.value)
            }
          />

          <label htmlFor="expense-category">
            Category *
          </label>

          <select
            id="expense-category"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value)
            }
          >
            <option value="">
              Select category
            </option>

            <option value="Food">Food</option>
            <option value="Shopping">
              Shopping
            </option>
            <option value="Transportation">
              Transportation
            </option>
            <option value="Rent">Rent</option>
            <option value="Bills">Bills</option>
            <option value="Health">Health</option>
            <option value="Education">
              Education
            </option>
            <option value="Entertainment">
              Entertainment
            </option>
            <option value="Travel">Travel</option>
            <option value="Other">Other</option>
          </select>

          <label htmlFor="expense-date">
            Expense Date *
          </label>

          <input
            id="expense-date"
            type="date"
            value={expenseDate}
            onChange={(event) =>
              setExpenseDate(event.target.value)
            }
          />

          <label htmlFor="expense-note">
            Note
          </label>

          <textarea
            id="expense-note"
            placeholder="Optional note"
            value={note}
            onChange={(event) =>
              setNote(event.target.value)
            }
          />

          <button
            type="submit"
            className="expense-save-button"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : editingId
                ? "Update Expense"
                : "Add Expense"}
          </button>

          {editingId && (
            <button
              type="button"
              className="expense-cancel-button"
              onClick={resetForm}
            >
              Cancel Update
            </button>
          )}
        </form>

        <div className="expense-list-card">
          <div className="expense-list-header">
            <div>
              <h2>Expense History</h2>

              <p>
                {search
                  ? `${filteredExpenses.length} of ${expenseList.length} expense record(s)`
                  : `${expenseList.length} expense record(s)`}
              </p>
            </div>
          </div>

          <div className="expense-search-box">
  <Search
    size={18}
    className="expense-search-icon"
  />

  <input
    type="text"
    placeholder="Search expense..."
    value={search}
    onChange={(event) =>
      setSearch(event.target.value)
    }
  />

  {search && (
    <button
      type="button"
      onClick={() => setSearch("")}
    >
      Clear
    </button>
  )}
</div>

          {filteredExpenses.length === 0 ? (
            <div className="expense-empty">
              <TrendingDown size={42} />

              <h3>
                {search
                  ? "No matching expenses found"
                  : "No expense records yet"}
              </h3>

              <p>
                {search
                  ? "Try another title, category, note, date or amount."
                  : "Add your first expense using the form."}
              </p>
            </div>
          ) : (
            <div className="expense-table-wrapper">
              <table className="expense-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredExpenses.map(
                    (expense) => (
                      <tr key={expense.id}>
                        <td>
                          <strong>
                            {expense.title}
                          </strong>

                          {expense.note && (
                            <small>
                              {expense.note}
                            </small>
                          )}
                        </td>

                        <td>
                          <span className="expense-category">
                            {expense.category}
                          </span>
                        </td>

                        <td>
                          {expense.expense_date
                            ? new Date(
                                expense.expense_date
                              ).toLocaleDateString()
                            : "-"}
                        </td>

                        <td className="expense-amount">
                          -
                          {formatCurrency(
                            expense.amount
                          )}
                        </td>

                        <td>
                          <div className="expense-actions">
                            <button
                              type="button"
                              className="expense-edit-button"
                              title="Edit expense"
                              onClick={() =>
                                handleEdit(expense)
                              }
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              className="expense-delete-button"
                              title="Delete expense"
                              onClick={() =>
                                handleDelete(
                                  expense.id
                                )
                              }
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Expense;