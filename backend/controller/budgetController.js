const {
  createBudget,
  getBudgetsByUser,
  updateBudgetById,
  deleteBudgetById,
} = require("../model/budgetModel");

const {
  createUserNotification,
} = require("../model/notificationModel");

const addBudget = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      title,
      amount,
      month,
      year,
    } = req.body;

    if (
      !title?.trim() ||
      !amount ||
      !month ||
      !year
    ) {
      return res.status(400).json({
        message:
          "Title, amount, month and year are required",
      });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({
        message:
          "Budget amount must be greater than zero",
      });
    }

    const budget = await createBudget(
      userId,
      title.trim(),
      Number(amount),
      month,
      Number(year)
    );

    try {
      await createUserNotification(
        userId,
        "Budget Added",
        `${title.trim()} budget of ${Number(
          amount
        ).toFixed(2)} was added for ${month} ${year}.`,
        "budget_added"
      );
    } catch (notificationError) {
      console.error(
        "Failed to create budget notification:",
        notificationError.message
      );
    }

    return res.status(201).json({
      message: "Budget added successfully",
      budget,
    });
  } catch (error) {
    console.error("Add budget error:", error);

    return res.status(500).json({
      message: "Failed to add budget",
      error: error.message,
    });
  }
};

const getMyBudgets = async (req, res) => {
  try {
    const budgets = await getBudgetsByUser(
      req.user.id
    );

    return res.status(200).json({
      message: "Budgets fetched successfully",
      budgets,
    });
  } catch (error) {
    console.error("Get budgets error:", error);

    return res.status(500).json({
      message: "Failed to fetch budgets",
      error: error.message,
    });
  }
};

const updateMyBudget = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      amount,
      month,
      year,
    } = req.body;

    if (
      !title?.trim() ||
      !amount ||
      !month ||
      !year
    ) {
      return res.status(400).json({
        message:
          "Title, amount, month and year are required",
      });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({
        message:
          "Budget amount must be greater than zero",
      });
    }

    const budget = await updateBudgetById(
      id,
      req.user.id,
      title.trim(),
      Number(amount),
      month,
      Number(year)
    );

    if (!budget) {
      return res.status(404).json({
        message: "Budget record not found",
      });
    }

    try {
      await createUserNotification(
        req.user.id,
        "Budget Updated",
        `${title.trim()} budget was updated to ${Number(
          amount
        ).toFixed(2)} for ${month} ${year}.`,
        "budget_updated"
      );
    } catch (notificationError) {
      console.error(
        "Failed to create budget update notification:",
        notificationError.message
      );
    }

    return res.status(200).json({
      message: "Budget updated successfully",
      budget,
    });
  } catch (error) {
    console.error("Update budget error:", error);

    return res.status(500).json({
      message: "Failed to update budget",
      error: error.message,
    });
  }
};

const deleteMyBudget = async (req, res) => {
  try {
    const { id } = req.params;

    const budget = await deleteBudgetById(
      id,
      req.user.id
    );

    if (!budget) {
      return res.status(404).json({
        message: "Budget record not found",
      });
    }

    try {
      await createUserNotification(
        req.user.id,
        "Budget Deleted",
        `${budget.title || "Budget"} for ${
          budget.month || ""
        } ${budget.year || ""} was deleted.`,
        "budget_deleted"
      );
    } catch (notificationError) {
      console.error(
        "Failed to create budget deletion notification:",
        notificationError.message
      );
    }

    return res.status(200).json({
      message: "Budget deleted successfully",
      budget,
    });
  } catch (error) {
    console.error("Delete budget error:", error);

    return res.status(500).json({
      message: "Failed to delete budget",
      error: error.message,
    });
  }
};

module.exports = {
  addBudget,
  getMyBudgets,
  updateMyBudget,
  deleteMyBudget,
};