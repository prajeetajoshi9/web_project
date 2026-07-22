const pool = require("../database/db");

const createUser = async (
  name,
  email,
  contact,
  password,
  image = null
) => {
  const result = await pool.query(
    `INSERT INTO users (
      name,
      email,
      contact,
      password,
      image
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING
      id,
      name,
      email,
      contact,
      image,
      role,
      is_blocked,
      currency,
      theme,
      created_at`,
    [name, email, contact, password, image]
  );

  return result.rows[0];
};

const existingUser = async (email) => {
  const result = await pool.query(
    `SELECT *
     FROM users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email]
  );

  return result.rows[0];
};

const getUserById = async (userId) => {
  const result = await pool.query(
    `SELECT
      id,
      name,
      email,
      contact,
      image,
      role,
      is_blocked,
      currency,
      theme,
      created_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [userId]
  );

  return result.rows[0];
};

const updateUserProfile = async (
  userId,
  name,
  contact,
  image = null
) => {
  const result = await pool.query(
    `UPDATE users
     SET
       name = $1,
       contact = $2,
       image = COALESCE($3, image)
     WHERE id = $4
     RETURNING
       id,
       name,
       email,
       contact,
       image,
       role,
       is_blocked,
       currency,
       theme,
       created_at`,
    [name, contact, image, userId]
  );

  return result.rows[0];
};

const updateUserPassword = async (
  userId,
  hashedPassword
) => {
  const result = await pool.query(
    `UPDATE users
     SET password = $1
     WHERE id = $2
     RETURNING id`,
    [hashedPassword, userId]
  );

  return result.rows[0];
};

const updateUserSettings = async (
  userId,
  currency,
  theme
) => {
  const result = await pool.query(
    `UPDATE users
     SET
       currency = $1,
       theme = $2
     WHERE id = $3
     RETURNING
       id,
       name,
       email,
       contact,
       image,
       role,
       is_blocked,
       currency,
       theme,
       created_at`,
    [currency, theme, userId]
  );

  return result.rows[0];
};

const deleteUserById = async (userId) => {
  const result = await pool.query(
    `DELETE FROM users
     WHERE id = $1
     RETURNING
       id,
       name,
       email`,
    [userId]
  );

  return result.rows[0];
};

const savePasswordResetToken = async (
  email,
  resetToken,
  resetTokenExpires
) => {
  const result = await pool.query(
    `UPDATE users
     SET
       reset_token = $1,
       reset_token_expires = $2
     WHERE LOWER(email) = LOWER($3)
     RETURNING
       id,
       name,
       email`,
    [resetToken, resetTokenExpires, email]
  );

  return result.rows[0];
};

const getUserByResetToken = async (resetToken) => {
  const result = await pool.query(
    `SELECT *
     FROM users
     WHERE reset_token = $1
       AND reset_token_expires > CURRENT_TIMESTAMP
     LIMIT 1`,
    [resetToken]
  );

  return result.rows[0];
};

const resetUserPassword = async (
  userId,
  hashedPassword
) => {
  const result = await pool.query(
    `UPDATE users
     SET
       password = $1,
       reset_token = NULL,
       reset_token_expires = NULL
     WHERE id = $2
     RETURNING
       id,
       name,
       email`,
    [hashedPassword, userId]
  );

  return result.rows[0];
};

module.exports = {
  createUser,
  existingUser,
  getUserById,
  updateUserProfile,
  updateUserPassword,
  updateUserSettings,
  deleteUserById,
  savePasswordResetToken,
  getUserByResetToken,
  resetUserPassword,
};