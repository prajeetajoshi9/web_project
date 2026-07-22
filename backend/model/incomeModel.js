const pool = require("../database/db");

const createIncome = async (
  userId,
  title,
  amount,
  category,
  incomeDate,
  note
) => {
  const result = await pool.query(
    `INSERT INTO income
      (user_id, title, amount, category, income_date, note)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, title, amount, category, incomeDate, note]
  );

  return result.rows[0];
};

const getIncomeByUser = async (userId) => {
  const result = await pool.query(
    `SELECT *
     FROM income
     WHERE user_id = $1
     ORDER BY income_date DESC, created_at DESC`,
    [userId]
  );

  return result.rows;
};

const updateIncomeById = async (
  id,
  userId,
  title,
  amount,
  category,
  incomeDate,
  note
) => {
  const result = await pool.query(
    `UPDATE income
     SET title = $1,
         amount = $2,
         category = $3,
         income_date = $4,
         note = $5
     WHERE id = $6 AND user_id = $7
     RETURNING *`,
    [title, amount, category, incomeDate, note, id, userId]
  );

  return result.rows[0];
};

const deleteIncomeById = async (id, userId) => {
  const result = await pool.query(
    `DELETE FROM income
     WHERE id = $1 AND user_id = $2
     RETURNING *`,
    [id, userId]
  );

  return result.rows[0];
};

module.exports = {
  createIncome,
  getIncomeByUser,
  updateIncomeById,
  deleteIncomeById,
};