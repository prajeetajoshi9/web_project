const pool = require("../database/db");

const createBudget = async (
  userId,
  title,
  amount,
  month,
  year
) => {
  const result = await pool.query(
    `INSERT INTO budgets
     (user_id, title, amount, month, year)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, title, amount, month, year]
  );

  return result.rows[0];
};

const getBudgetsByUser = async (userId) => {
  const result = await pool.query(
    `SELECT *
     FROM budgets
     WHERE user_id = $1
     ORDER BY year DESC, id DESC`,
    [userId]
  );

  return result.rows;
};

const updateBudgetById = async (
  id,
  userId,
  title,
  amount,
  month,
  year
) => {
  const result = await pool.query(
    `UPDATE budgets
     SET title = $1,
         amount = $2,
         month = $3,
         year = $4
     WHERE id = $5
       AND user_id = $6
     RETURNING *`,
    [title, amount, month, year, id, userId]
  );

  return result.rows[0];
};

const deleteBudgetById = async (id, userId) => {
  const result = await pool.query(
    `DELETE FROM budgets
     WHERE id = $1
       AND user_id = $2
     RETURNING *`,
    [id, userId]
  );

  return result.rows[0];
};

module.exports = {
  createBudget,
  getBudgetsByUser,
  updateBudgetById,
  deleteBudgetById,
};