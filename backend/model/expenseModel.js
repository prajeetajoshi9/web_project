const pool = require("../database/db");

const createExpense = async (
  userId,
  title,
  amount,
  category,
  expenseDate,
  note
) => {
  const result = await pool.query(
    `INSERT INTO expenses
     (user_id, title, amount, category, expense_date, note)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, title, amount, category, expenseDate, note]
  );

  return result.rows[0];
};

const getExpensesByUser = async (userId) => {
  const result = await pool.query(
    `SELECT *
     FROM expenses
     WHERE user_id = $1
     ORDER BY expense_date DESC, created_at DESC`,
    [userId]
  );

  return result.rows;
};

const updateExpenseById = async (
  id,
  userId,
  title,
  amount,
  category,
  expenseDate,
  note
) => {
  const result = await pool.query(
    `UPDATE expenses
     SET title = $1,
         amount = $2,
         category = $3,
         expense_date = $4,
         note = $5
     WHERE id = $6
       AND user_id = $7
     RETURNING *`,
    [title, amount, category, expenseDate, note, id, userId]
  );

  return result.rows[0];
};

const deleteExpenseById = async (id, userId) => {
  const result = await pool.query(
    `DELETE FROM expenses
     WHERE id = $1
       AND user_id = $2
     RETURNING *`,
    [id, userId]
  );

  return result.rows[0];
};

module.exports = {
  createExpense,
  getExpensesByUser,
  updateExpenseById,
  deleteExpenseById,
};