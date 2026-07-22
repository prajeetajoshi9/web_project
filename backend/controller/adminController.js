const pool = require("../database/db");

const bcrypt = require("bcrypt");

const {
  updateUserSettings,
} = require("../model/userModel");

const getAdminDashboard = async (req, res) => {
  try {
    const totalUsersResult = await pool.query(
      `SELECT COUNT(*) AS total
       FROM users
       WHERE role = 'user'`
    );

    const blockedUsersResult = await pool.query(
      `SELECT COUNT(*) AS total
       FROM users
       WHERE role = 'user'
         AND is_blocked = TRUE`
    );

    const activeUsersResult = await pool.query(
      `SELECT COUNT(*) AS total
       FROM users
       WHERE role = 'user'
         AND is_blocked = FALSE`
    );

    const incomeResult = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) AS total
       FROM income`
    );

    const expenseResult = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) AS total
       FROM expenses`
    );

    const recentUsersResult = await pool.query(
      `SELECT
         id,
         name,
         email,
         contact,
         image,
         role,
         is_blocked,
         created_at
       FROM users
       WHERE role = 'user'
       ORDER BY created_at DESC
       LIMIT 5`
    );

    return res.status(200).json({
      message: "Admin dashboard fetched successfully",

      summary: {
        totalUsers: Number(
          totalUsersResult.rows[0].total
        ),

        blockedUsers: Number(
          blockedUsersResult.rows[0].total
        ),

        activeUsers: Number(
          activeUsersResult.rows[0].total
        ),

        totalIncome: Number(
          incomeResult.rows[0].total
        ),

        totalExpense: Number(
          expenseResult.rows[0].total
        ),
      },

      recentUsers: recentUsersResult.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to load admin dashboard",
      error: error.message,
    });
  }
};


const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         id,
         name,
         email,
         contact,
         image,
         role,
         is_blocked,
         created_at
       FROM users
       WHERE role = 'user'
       ORDER BY created_at DESC`
    );

    return res.status(200).json({
      message: "Users fetched successfully",
      users: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch users",
      error: error.message,
    });
  }
};

const blockUser = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE users
       SET is_blocked = TRUE
       WHERE id = $1
         AND role = 'user'
       RETURNING
         id,
         name,
         email,
         contact,
         image,
         role,
         is_blocked,
         created_at`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "User blocked successfully",
      user: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to block user",
      error: error.message,
    });
  }
};

const unblockUser = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE users
       SET is_blocked = FALSE
       WHERE id = $1
         AND role = 'user'
       RETURNING
         id,
         name,
         email,
         contact,
         image,
         role,
         is_blocked,
         created_at`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "User unblocked successfully",
      user: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to unblock user",
      error: error.message,
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM users
       WHERE id = $1
         AND role = 'user'
       RETURNING id, name, email`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "User deleted successfully",
      user: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete user",
      error: error.message,
    });
  }
}; 

const getAdminActivity = async (req, res) => {
  try {
    const recentUsersResult = await pool.query(
      `SELECT
         id,
         name,
         email,
         created_at
       FROM users
       WHERE role = 'user'
       ORDER BY created_at DESC
       LIMIT 10`
    );

    const recentIncomeResult = await pool.query(
      `SELECT
         income.id,
         income.title,
         income.amount,
         income.category,
         income.income_date,
         income.created_at,
         users.name AS user_name,
         users.email AS user_email
       FROM income
       INNER JOIN users
         ON users.id = income.user_id
       ORDER BY income.created_at DESC
       LIMIT 10`
    );

    const recentExpenseResult = await pool.query(
      `SELECT
         expenses.id,
         expenses.title,
         expenses.amount,
         expenses.category,
         expenses.expense_date,
         expenses.created_at,
         users.name AS user_name,
         users.email AS user_email
       FROM expenses
       INNER JOIN users
         ON users.id = expenses.user_id
       ORDER BY expenses.created_at DESC
       LIMIT 10`
    );

    const recentActivities = [
      ...recentUsersResult.rows.map((user) => ({
        id: `user-${user.id}`,
        type: "user_registered",
        title: "New user registered",
        message: `${user.name} created a BudgetBuddy account.`,
        userName: user.name,
        userEmail: user.email,
        amount: null,
        category: null,
        activityDate: user.created_at,
      })),

      ...recentIncomeResult.rows.map((income) => ({
        id: `income-${income.id}`,
        type: "income_added",
        title: "Income added",
        message: `${income.user_name} added income: ${income.title}.`,
        userName: income.user_name,
        userEmail: income.user_email,
        amount: Number(income.amount || 0),
        category: income.category,
        activityDate:
          income.created_at || income.income_date,
      })),

      ...recentExpenseResult.rows.map((expense) => ({
        id: `expense-${expense.id}`,
        type: "expense_added",
        title: "Expense added",
        message: `${expense.user_name} added expense: ${expense.title}.`,
        userName: expense.user_name,
        userEmail: expense.user_email,
        amount: Number(expense.amount || 0),
        category: expense.category,
        activityDate:
          expense.created_at || expense.expense_date,
      })),
    ]
      .sort(
        (first, second) =>
          new Date(second.activityDate) -
          new Date(first.activityDate)
      )
      .slice(0, 20);

    return res.status(200).json({
      message: "Admin activity fetched successfully",
      activities: recentActivities,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch admin activity",
      error: error.message,
    });
  }
};

const getAdminReports = async (req, res) => {
  try {
    const incomeByCategoryResult = await pool.query(
      `SELECT
         category,
         COALESCE(SUM(amount), 0) AS total
       FROM income
       GROUP BY category
       ORDER BY total DESC`
    );

    const expenseByCategoryResult = await pool.query(
      `SELECT
         category,
         COALESCE(SUM(amount), 0) AS total
       FROM expenses
       GROUP BY category
       ORDER BY total DESC`
    );

    const monthlyIncomeResult = await pool.query(
      `SELECT
         TO_CHAR(
           DATE_TRUNC('month', income_date),
           'YYYY-MM'
         ) AS month,
         COALESCE(SUM(amount), 0) AS total
       FROM income
       GROUP BY DATE_TRUNC('month', income_date)
       ORDER BY DATE_TRUNC('month', income_date)`
    );

    const monthlyExpenseResult = await pool.query(
      `SELECT
         TO_CHAR(
           DATE_TRUNC('month', expense_date),
           'YYYY-MM'
         ) AS month,
         COALESCE(SUM(amount), 0) AS total
       FROM expenses
       GROUP BY DATE_TRUNC('month', expense_date)
       ORDER BY DATE_TRUNC('month', expense_date)`
    );

    const userActivityResult = await pool.query(
      `SELECT
         users.id,
         users.name,
         users.email,
         COALESCE(
           (
             SELECT SUM(income.amount)
             FROM income
             WHERE income.user_id = users.id
           ),
           0
         ) AS total_income,
         COALESCE(
           (
             SELECT SUM(expenses.amount)
             FROM expenses
             WHERE expenses.user_id = users.id
           ),
           0
         ) AS total_expense
       FROM users
       WHERE users.role = 'user'
       ORDER BY total_expense DESC`
    );

    const totalIncome = monthlyIncomeResult.rows.reduce(
      (sum, item) => sum + Number(item.total || 0),
      0
    );

    const totalExpense =
      monthlyExpenseResult.rows.reduce(
        (sum, item) => sum + Number(item.total || 0),
        0
      );

    return res.status(200).json({
      message: "Admin reports fetched successfully",

      summary: {
        totalIncome,
        totalExpense,
        netActivity: totalIncome - totalExpense,
      },

      incomeByCategory:
        incomeByCategoryResult.rows.map((item) => ({
          category: item.category,
          total: Number(item.total || 0),
        })),

      expenseByCategory:
        expenseByCategoryResult.rows.map((item) => ({
          category: item.category,
          total: Number(item.total || 0),
        })),

      monthlyIncome:
        monthlyIncomeResult.rows.map((item) => ({
          month: item.month,
          total: Number(item.total || 0),
        })),

      monthlyExpense:
        monthlyExpenseResult.rows.map((item) => ({
          month: item.month,
          total: Number(item.total || 0),
        })),

      userActivity:
        userActivityResult.rows.map((item) => ({
          id: item.id,
          name: item.name,
          email: item.email,
          totalIncome: Number(
            item.total_income || 0
          ),
          totalExpense: Number(
            item.total_expense || 0
          ),
        })),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch admin reports",
      error: error.message,
    });
  }
};

const getAdminProfile = async (req, res) => {
  try {
    const adminId = req.user.id;

    const result = await pool.query(
      `SELECT
         id,
         name,
         email,
         contact,
         image,
         role,
         currency,
         theme,
         created_at
       FROM users
       WHERE id = $1
         AND role = 'admin'`,
      [adminId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Admin profile not found",
      });
    }

    return res.status(200).json({
      message: "Admin profile fetched successfully",
      admin: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch admin profile",
      error: error.message,
    });
  }
};

const updateAdminProfile = async (req, res) => {
  try {
    const adminId = req.user.id;
    const { name, contact } = req.body;

    if (!name || !contact) {
      return res.status(400).json({
        message: "Name and contact are required",
      });
    }

    if (name.trim().length < 3) {
      return res.status(400).json({
        message: "Name must be at least 3 characters",
      });
    }

    const image = req.file
      ? req.file.filename
      : null;

    const result = await pool.query(
      `UPDATE users
       SET
         name = $1,
         contact = $2,
         image = COALESCE($3, image)
       WHERE id = $4
         AND role = 'admin'
       RETURNING
         id,
         name,
         email,
         contact,
         image,
         role,
         currency,
         theme,
         created_at`,
      [
        name.trim(),
        contact.trim(),
        image,
        adminId,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Admin profile not found",
      });
    }

    return res.status(200).json({
      message: "Admin profile updated successfully",
      admin: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update admin profile",
      error: error.message,
    });
  }
};

const changeAdminPassword = async (req, res) => {
  try {
    const adminId = req.user.id;

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        message: "All password fields are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message:
          "New password must be at least 6 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }

    const adminResult = await pool.query(
      `SELECT *
       FROM users
       WHERE id = $1
         AND role = 'admin'`,
      [adminId]
    );

    if (adminResult.rows.length === 0) {
      return res.status(404).json({
        message: "Admin account not found",
      });
    }

    const admin = adminResult.rows[0];

    const currentPasswordMatched =
      await bcrypt.compare(
        currentPassword,
        admin.password
      );

    if (!currentPasswordMatched) {
      return res.status(401).json({
        message: "Current password is incorrect",
      });
    }

    const samePassword = await bcrypt.compare(
      newPassword,
      admin.password
    );

    if (samePassword) {
      return res.status(400).json({
        message:
          "New password must be different from current password",
      });
    }

    const hashedPassword = await bcrypt.hash(
      newPassword,
      10
    );

    await pool.query(
      `UPDATE users
       SET password = $1
       WHERE id = $2`,
      [hashedPassword, adminId]
    );

    return res.status(200).json({
      message: "Admin password changed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to change admin password",
      error: error.message,
    });
  }
};

const updateAdminSettings = async (req, res) => {
  try {
    const adminId = req.user.id;
    const { currency, theme } = req.body;

    const allowedCurrencies = [
      "NPR",
      "USD",
      "INR",
      "EUR",
    ];

    const allowedThemes = [
      "dark",
      "light",
    ];

    if (!currency || !theme) {
      return res.status(400).json({
        message: "Currency and theme are required",
      });
    }

    if (!allowedCurrencies.includes(currency)) {
      return res.status(400).json({
        message: "Invalid currency selected",
      });
    }

    if (!allowedThemes.includes(theme)) {
      return res.status(400).json({
        message: "Invalid theme selected",
      });
    }

    const updatedAdmin = await updateUserSettings(
      adminId,
      currency,
      theme
    );

    if (!updatedAdmin) {
      return res.status(404).json({
        message: "Admin account not found",
      });
    }

    return res.status(200).json({
      message: "Admin settings updated successfully",
      admin: updatedAdmin,
    });
  } catch (error) {
    console.error(
      "Update admin settings error:",
      error
    );

    return res.status(500).json({
      message: "Failed to update admin settings",
      error: error.message,
    });
  }
};


module.exports = {
  getAdminDashboard,
  getAllUsers,
  blockUser,
  unblockUser,
  deleteUser,
  getAdminActivity,
  getAdminReports,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
  updateAdminSettings,
};