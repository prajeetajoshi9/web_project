const {
  createExpense,
  getExpensesByUser,
  updateExpenseById,
  deleteExpenseById,
  createUserNotification,
  createAdminNotifications,
} = require("../model/expenseModel");

const {
  createNotification,
  notificationExists,
} = require("../model/notificationModel");

const {
  getCurrentBudget,
  getTotalExpense,
} = require("../model/dashboardModel");

const checkBudgetStatus = async (userId) => {
  const currentBudget = Number(
    await getCurrentBudget(userId)
  );

  const totalExpense = Number(
    await getTotalExpense(userId)
  );

  const percentageUsed =
    currentBudget > 0
      ? (totalExpense / currentBudget) * 100
      : 0;

  if (currentBudget > 0) {
    if (
      percentageUsed >= 80 &&
      percentageUsed < 100
    ) {
      const warningAlreadyExists =
        await notificationExists(
          userId,
          "budget_warning"
        );

      if (!warningAlreadyExists) {
        await createNotification(
          userId,
          "Budget Warning",
          `You have used ${percentageUsed.toFixed(
            1
          )}% of your current budget.`,
          "budget_warning"
        );
      }
    }

    if (totalExpense >= currentBudget) {
      const exceededAlreadyExists =
        await notificationExists(
          userId,
          "budget_exceeded"
        );

      if (!exceededAlreadyExists) {
        await createNotification(
          userId,
          "Budget Exceeded",
          `Your total expenses of ${totalExpense.toFixed(
            2
          )} have reached or exceeded your budget of ${currentBudget.toFixed(
            2
          )}.`,
          "budget_exceeded"
        );
      }
    }
  }

  return {
    currentBudget,
    totalExpense,
    percentageUsed,
    exceeded:
      currentBudget > 0 &&
      totalExpense >= currentBudget,
    warning:
      currentBudget > 0 &&
      percentageUsed >= 80 &&
      percentageUsed < 100,
  };
};

const addExpense = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      title,
      amount,
      category,
      expenseDate,
      note,
    } = req.body;

    if (
      !title?.trim() ||
      !amount ||
      !category ||
      !expenseDate
    ) {
      return res.status(400).json({
        message:
          "Title, amount, category and date are required",
      });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({
        message:
          "Amount must be greater than zero",
      });
    }

    const expense = await createExpense(
      userId,
      title.trim(),
      Number(amount),
      category,
      expenseDate,
      note?.trim() || null
    );

    try {
      await createNotification(
        userId,
        "Expense Added",
        `${title.trim()} expense of ${Number(
          amount
        ).toFixed(2)} was added successfully.`,
        "expense_added"
      );
    } catch (notificationError) {
      console.error(
        "Failed to create expense notification:",
        notificationError.message
      );
    }

    const budgetStatus =
      await checkBudgetStatus(userId);

    return res.status(201).json({
      message: "Expense added successfully",
      expense,
      budgetStatus,
    });
  } catch (error) {
    console.error("Add expense error:", error);

    return res.status(500).json({
      message: "Failed to add expense",
      error: error.message,
    });
  }
};

const getMyExpenses = async (req, res) => {
  try {
    const expenses = await getExpensesByUser(
      req.user.id
    );

    return res.status(200).json({
      message: "Expenses fetched successfully",
      expenses,
    });
  } catch (error) {
    console.error("Get expenses error:", error);

    return res.status(500).json({
      message: "Failed to fetch expenses",
      error: error.message,
    });
  }
};

const updateMyExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      amount,
      category,
      expenseDate,
      note,
    } = req.body;

    if (
      !title?.trim() ||
      !amount ||
      !category ||
      !expenseDate
    ) {
      return res.status(400).json({
        message:
          "Title, amount, category and date are required",
      });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({
        message:
          "Amount must be greater than zero",
      });
    }

    const expense = await updateExpenseById(
      id,
      req.user.id,
      title.trim(),
      Number(amount),
      category,
      expenseDate,
      note?.trim() || null
    );

    if (!expense) {
      return res.status(404).json({
        message: "Expense record not found",
      });
    }

    try {
      await createNotification(
        req.user.id,
        "Expense Updated",
        `${title.trim()} expense was updated to ${Number(
          amount
        ).toFixed(2)}.`,
        "expense_updated"
      );
    } catch (notificationError) {
      console.error(
        "Failed to create expense update notification:",
        notificationError.message
      );
    }

    const budgetStatus =
      await checkBudgetStatus(req.user.id);

    return res.status(200).json({
      message: "Expense updated successfully",
      expense,
      budgetStatus,
    });
  } catch (error) {
    console.error("Update expense error:", error);

    return res.status(500).json({
      message: "Failed to update expense",
      error: error.message,
    });
  }
};

const deleteMyExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await deleteExpenseById(
      id,
      req.user.id
    );

    if (!expense) {
      return res.status(404).json({
        message: "Expense record not found",
      });
    }

    try {
      await createNotification(
        req.user.id,
        "Expense Deleted",
        `${expense.title || "Expense"} was deleted successfully.`,
        "expense_deleted"
      );
    } catch (notificationError) {
      console.error(
        "Failed to create expense deletion notification:",
        notificationError.message
      );
    }

    const budgetStatus =
      await checkBudgetStatus(req.user.id);

    return res.status(200).json({
      message: "Expense deleted successfully",
      expense,
      budgetStatus,
    });
  } catch (error) {
    console.error("Delete expense error:", error);

    return res.status(500).json({
      message: "Failed to delete expense",
      error: error.message,
    });
  }
};

module.exports = {
  addExpense,
  getMyExpenses,
  updateMyExpense,
  deleteMyExpense,
};