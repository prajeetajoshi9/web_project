import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/income.css";

function Income() {
  const savedUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [incomeList, setIncomeList] = useState([]);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [incomeDate, setIncomeDate] = useState("");
  const [note, setNote] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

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

  const fetchIncome = async () => {
    try {
      const response = await API.get(
        "/income/getAll",
        getAuthConfig()
      );

      setIncomeList(response.data.income || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load income records"
      );
    }
  };

  useEffect(() => {
    const loadIncome = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await API.get("/income/getAll", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setIncomeList(response.data.income || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to load income records"
        );
      }
    };

    loadIncome();
  }, []);

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("");
    setIncomeDate("");
    setNote("");
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title || !amount || !category || !incomeDate) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (Number(amount) <= 0) {
      toast.error("Amount must be greater than zero");
      return;
    }

    const incomeData = {
      title: title.trim(),
      amount: Number(amount),
      category,
      incomeDate,
      note: note.trim(),
    };

    try {
      setLoading(true);

      if (editingId) {
        const response = await API.put(
          `/income/update/${editingId}`,
          incomeData,
          getAuthConfig()
        );

        toast.success(
          response.data.message ||
            "Income updated successfully"
        );
      } else {
        const response = await API.post(
          "/income/create",
          incomeData,
          getAuthConfig()
        );

        toast.success(
          response.data.message ||
            "Income added successfully"
        );
      }

      resetForm();
      await fetchIncome();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to save income"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (income) => {
    setEditingId(income.id);
    setTitle(income.title || "");
    setAmount(income.amount || "");
    setCategory(income.category || "");

    setIncomeDate(
      income.income_date
        ? income.income_date.split("T")[0]
        : ""
    );

    setNote(income.note || "");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this income?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await API.delete(
        `/income/delete/${id}`,
        getAuthConfig()
      );

      toast.success(
        response.data.message ||
          "Income deleted successfully"
      );

      await fetchIncome();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete income"
      );
    }
  };

  const totalIncome = incomeList.reduce(
    (total, income) =>
      total + Number(income.amount || 0),
    0
  );

  return (
    <div className="income-page">
      <header className="income-header">
        <div>
          <Link to="/dashboard" className="income-back">
            <ArrowLeft size={18} />
           
          </Link>

          <h1>Income Management</h1>

        </div>

        <div className="income-total-card">
          <TrendingUp size={24} />

          <div>
            <span>Total Income</span>
            <strong>
              {formatCurrency(totalIncome)}
            </strong>
          </div>
        </div>
      </header>

      <section className="income-layout">
        <form
          className="income-form-card"
          onSubmit={handleSubmit}
        >
          <div className="income-card-title">
            <Plus size={21} />

            <div>
              <h2>
                {editingId
                  ? "Update Income"
                  : "Add New Income"}
              </h2>

              <p>
                Enter the income information below.
              </p>
            </div>
          </div>

          <label>Income Title *</label>

          <input
            type="text"
            placeholder="Example: Monthly Salary"
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
          />

          <label>Amount *</label>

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

          <label>Category *</label>

          <select
            value={category}
            onChange={(event) =>
              setCategory(event.target.value)
            }
          >
            <option value="">Select category</option>
            <option value="Salary">Salary</option>
            <option value="Freelance">Freelance</option>
            <option value="Business">Business</option>
            <option value="Scholarship">
              Scholarship
            </option>
            <option value="Investment">
              Investment
            </option>
            <option value="Gift">Gift</option>
            <option value="Other">Other</option>
          </select>

          <label>Income Date *</label>

          <input
            type="date"
            value={incomeDate}
            onChange={(event) =>
              setIncomeDate(event.target.value)
            }
          />

          <label>Note</label>

          <textarea
            placeholder="Optional note"
            value={note}
            onChange={(event) =>
              setNote(event.target.value)
            }
          />

          <button
            type="submit"
            className="income-save-button"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : editingId
                ? "Update Income"
                : "Add Income"}
          </button>

          {editingId && (
            <button
              type="button"
              className="income-cancel-button"
              onClick={resetForm}
            >
              Cancel Update
            </button>
          )}
        </form>

        <div className="income-list-card">
          <div className="income-list-header">
            <div>
              <h2>Income History</h2>

              <p>
                {incomeList.length} income record(s)
              </p>
            </div>
          </div>

          {incomeList.length === 0 ? (
            <div className="income-empty">
              <TrendingUp size={42} />

              <h3>No income records yet</h3>

              <p>
                Add your first income using the form.
              </p>
            </div>
          ) : (
            <div className="income-table-wrapper">
              <table className="income-table">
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
                  {incomeList.map((income) => (
                    <tr key={income.id}>
                      <td>
                        <strong>{income.title}</strong>

                        {income.note && (
                          <small>{income.note}</small>
                        )}
                      </td>

                      <td>
                        <span className="income-category">
                          {income.category}
                        </span>
                      </td>

                      <td>
                        {income.income_date
                          ? new Date(
                              income.income_date
                            ).toLocaleDateString()
                          : "-"}
                      </td>

                      <td className="income-amount">
                        +{formatCurrency(income.amount)}
                      </td>

                      <td>
                        <div className="income-actions">
                          <button
                            type="button"
                            className="income-edit-button"
                            title="Edit income"
                            onClick={() =>
                              handleEdit(income)
                            }
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            className="income-delete-button"
                            title="Delete income"
                            onClick={() =>
                              handleDelete(income.id)
                            }
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Income;