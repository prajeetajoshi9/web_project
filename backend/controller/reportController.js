const pool = require("../database/db");

const getReport = async (req, res) => {
  try {
    const userId = Number(req.user.id);

    const selectedMonth = Number(req.query.month);
    const selectedYear = Number(req.query.year);

    if (
      !selectedMonth ||
      selectedMonth < 1 ||
      selectedMonth > 12
    ) {
      return res.status(400).json({
        message: "A valid month between 1 and 12 is required",
      });
    }

    if (
      !selectedYear ||
      selectedYear < 2000
    ) {
      return res.status(400).json({
        message: "A valid year is required",
      });
    }

    console.log("Report user ID:", userId);
    console.log("Report month:", selectedMonth);
    console.log("Report year:", selectedYear);

    const incomeResult = await pool.query(
      `SELECT
         id,
         user_id,
         title,
         amount,
         category,
         income_date,
         note,
         created_at
       FROM income
       WHERE user_id = $1
         AND EXTRACT(MONTH FROM income_date) = $2
         AND EXTRACT(YEAR FROM income_date) = $3
       ORDER BY income_date DESC, created_at DESC`,
      [
        userId,
        selectedMonth,
        selectedYear,
      ]
    );

    const expenseResult = await pool.query(
      `SELECT
         id,
         user_id,
         title,
         amount,
         category,
         expense_date,
         note,
         created_at
       FROM expenses
       WHERE user_id = $1
         AND EXTRACT(MONTH FROM expense_date) = $2
         AND EXTRACT(YEAR FROM expense_date) = $3
       ORDER BY expense_date DESC, created_at DESC`,
      [
        userId,
        selectedMonth,
        selectedYear,
      ]
    );

    const totalIncome = incomeResult.rows.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

    const totalExpense = expenseResult.rows.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

    console.log(
      "Income records found:",
      incomeResult.rows.length
    );

    console.log(
      "Expense records found:",
      expenseResult.rows.length
    );

    return res.status(200).json({
      message: "Report generated successfully",

      period: {
        month: selectedMonth,
        year: selectedYear,
      },

      income: incomeResult.rows,
      expenses: expenseResult.rows,

      summary: {
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense,
      },
    });
  } catch (error) {
    console.error("Report error:", error);

    return res.status(500).json({
      message: "Failed to generate report",
      error: error.message,
    });
  }
};

module.exports = {
  getReport,
};