const pool = require("../database/db");

const getTotalIncome = async (userId) => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total
     FROM income
     WHERE user_id = $1`,
    [userId]
  );

  return Number(result.rows[0].total);
};

const getTotalExpense = async (userId) => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total
     FROM expenses
     WHERE user_id = $1`,
    [userId]
  );

  return Number(result.rows[0].total);
};

const getCurrentBudget = async (userId) => {
  const currentDate = new Date();
  const currentMonth = currentDate.toLocaleString("en-US", {
    month: "long",
  });
  const currentYear = currentDate.getFullYear();

  const result = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total
     FROM budgets
     WHERE user_id = $1
       AND LOWER(month) = LOWER($2)
       AND year = $3`,
    [userId, currentMonth, currentYear]
  );

  return Number(result.rows[0].total);
};

const getRecentTransactions = async (userId) => {
  const result = await pool.query(
    `
    SELECT
      id,
      title,
      amount,
      category,
      income_date AS transaction_date,
      'income' AS transaction_type
    FROM income
    WHERE user_id = $1

    UNION ALL

    SELECT
      id,
      title,
      amount,
      category,
      expense_date AS transaction_date,
      'expense' AS transaction_type
    FROM expenses
    WHERE user_id = $1

    ORDER BY transaction_date DESC
    LIMIT 5
    `,
    [userId]
  );

  return result.rows;
};
const getCurrentMonthExpense = async (userId) => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total
     FROM expenses
     WHERE user_id = $1
       AND DATE_TRUNC('month', expense_date) =
           DATE_TRUNC('month', CURRENT_DATE)`,
    [userId]
  );

  return Number(result.rows[0].total);
};

const getPreviousMonthExpense = async (userId) => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total
     FROM expenses
     WHERE user_id = $1
       AND DATE_TRUNC('month', expense_date) =
           DATE_TRUNC(
             'month',
             CURRENT_DATE - INTERVAL '1 month'
           )`,
    [userId]
  );

  return Number(result.rows[0].total);
};

module.exports = {
  getTotalIncome,
  getTotalExpense,
  getCurrentBudget,
  getRecentTransactions,
  getCurrentMonthExpense,

  getPreviousMonthExpense,
};