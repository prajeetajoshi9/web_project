import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Plus,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/budget.css";

function Budget() {
  const savedUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [budgetList, setBudgetList] = useState([]);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState(
    new Date().getFullYear()
  );

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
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
      currencyDetails[currency] || currencyDetails.NPR;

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

  const fetchBudgets = async () => {
    try {
      const response = await API.get(
        "/budget/getAll",
        getAuthConfig()
      );

      setBudgetList(response.data.budgets || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load budget records"
      );
    }
  };

  useEffect(() => {
    const loadBudgets = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await API.get("/budget/getAll", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setBudgetList(response.data.budgets || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to load budget records"
        );
      }
    };

    loadBudgets();
  }, []);

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setMonth("");
    setYear(new Date().getFullYear());
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title || !amount || !month || !year) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (Number(amount) <= 0) {
      toast.error(
        "Budget amount must be greater than zero"
      );
      return;
    }

    const budgetData = {
      title: title.trim(),
      amount: Number(amount),
      month,
      year: Number(year),
    };

    try {
      setLoading(true);

      if (editingId) {
        const response = await API.put(
          `/budget/update/${editingId}`,
          budgetData,
          getAuthConfig()
        );

        toast.success(
          response.data.message ||
            "Budget updated successfully"
        );
      } else {
        const response = await API.post(
          "/budget/create",
          budgetData,
          getAuthConfig()
        );

        toast.success(
          response.data.message ||
            "Budget added successfully"
        );
      }

      resetForm();
      await fetchBudgets();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to save budget"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (budget) => {
    setEditingId(budget.id);
    setTitle(budget.title || "");
    setAmount(budget.amount || "");
    setMonth(budget.month || "");
    setYear(budget.year || new Date().getFullYear());

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this budget?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await API.delete(
        `/budget/delete/${id}`,
        getAuthConfig()
      );

      toast.success(
        response.data.message ||
          "Budget deleted successfully"
      );

      await fetchBudgets();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete budget"
      );
    }
  };

  const currentMonth = new Date().toLocaleString(
    "en-US",
    {
      month: "long",
    }
  );

  const currentYear = new Date().getFullYear();

  const currentBudget = budgetList
    .filter(
      (budget) =>
        budget.month?.toLowerCase() ===
          currentMonth.toLowerCase() &&
        Number(budget.year) === currentYear
    )
    .reduce(
      (total, budget) =>
        total + Number(budget.amount || 0),
      0
    );

  return (
    <div className="budget-page">
      <header className="budget-header">
        <div>
          <Link to="/dashboard" className="budget-back">
            <ArrowLeft size={18} />
            
          </Link>

          <h1>Budget Management</h1>
          
        </div>

        <div className="current-budget-card">
          <Wallet size={25} />

          <div>
            <span>
              {currentMonth} {currentYear} Budget
            </span>

            <strong>
              {formatCurrency(currentBudget)}
            </strong>
          </div>
        </div>
      </header>

      <section className="budget-layout">
        <form
          className="budget-form-card"
          onSubmit={handleSubmit}
        >
          <div className="budget-card-heading">
            <Plus size={21} />

            <div>
              <h2>
                {editingId
                  ? "Update Budget"
                  : "Add New Budget"}
              </h2>

              <p>Enter your monthly budget details.</p>
            </div>
          </div>

          <label>Budget Title *</label>

          <input
            type="text"
            placeholder="Example: Monthly Budget"
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
          />

          <label>Budget Amount *</label>

          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter amount"
            value={amount}
            onChange={(event) =>
              setAmount(event.target.value)
            }
          />

          <label>Month *</label>

          <select
            value={month}
            onChange={(event) =>
              setMonth(event.target.value)
            }
          >
            <option value="">Select month</option>

            {months.map((monthName) => (
              <option
                key={monthName}
                value={monthName}
              >
                {monthName}
              </option>
            ))}
          </select>

          <label>Year *</label>

          <input
            type="number"
            min="2000"
            max={new Date().getFullYear() + 20}
            value={year}
            onChange={(event) =>
              setYear(event.target.value)
            }
          />

          <button
            type="submit"
            className="budget-save-button"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : editingId
                ? "Update Budget"
                : "Add Budget"}
          </button>

          {editingId && (
            <button
              type="button"
              className="budget-cancel-button"
              onClick={resetForm}
            >
              Cancel Update
            </button>
          )}
        </form>

        <div className="budget-history-card">
          <div className="budget-history-heading">
            <div>
              <h2>Budget History</h2>

              <p>
                {budgetList.length} budget record(s)
              </p>
            </div>
          </div>

          {budgetList.length === 0 ? (
            <div className="budget-empty">
              <Wallet size={44} />

              <h3>No budgets added yet</h3>

              <p>Add your first monthly budget.</p>
            </div>
          ) : (
            <div className="budget-list">
              {budgetList.map((budget) => (
                <div
                  className="budget-record"
                  key={budget.id}
                >
                  <div className="budget-record-main">
                    <Wallet size={20} />

                    <div>
                      <h3>{budget.title}</h3>

                      <p>
                        {budget.month} {budget.year}
                      </p>
                    </div>
                  </div>

                  <div className="budget-record-right">
                    <strong>
                      {formatCurrency(budget.amount)}
                    </strong>

                    <div className="budget-actions">
                      <button
                        type="button"
                        className="budget-edit-button"
                        title="Edit budget"
                        onClick={() =>
                          handleEdit(budget)
                        }
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className="budget-delete-button"
                        title="Delete budget"
                        onClick={() =>
                          handleDelete(budget.id)
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Budget;