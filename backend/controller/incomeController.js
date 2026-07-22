const {
  createIncome,
  getIncomeByUser,
  updateIncomeById,
  deleteIncomeById,
} = require("../model/incomeModel");

const {
  createUserNotification,
} = require("../model/notificationModel");

const addIncome = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      title,
      amount,
      category,
      incomeDate,
      note,
    } = req.body;

    if (
      !title ||
      !amount ||
      !category ||
      !incomeDate
    ) {
      return res.status(400).json({
        message:
          "Title, amount, category, and date are required",
      });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({
        message:
          "Amount must be greater than zero",
      });
    }

    const income = await createIncome(
      userId,
      title.trim(),
      Number(amount),
      category,
      incomeDate,
      note?.trim() || null
    );

    try {
      await createUserNotification(
        userId,
        "Income Added",
        `${title.trim()} income of ${amount} was added successfully.`,
        "income_added"
      );
    } catch (notificationError) {
      console.error(
        "Failed to create income notification:",
        notificationError.message
      );
    }

    return res.status(201).json({
      message: "Income added successfully",
      income,
    });
  } catch (error) {
    console.error("Add income error:", error);

    return res.status(500).json({
      message: "Failed to add income",
      error: error.message,
    });
  }
};

const getMyIncome = async (req, res) => {
  try {
    const income = await getIncomeByUser(
      req.user.id
    );

    return res.status(200).json({
      message: "Income fetched successfully",
      income,
    });
  } catch (error) {
    console.error("Get income error:", error);

    return res.status(500).json({
      message: "Failed to fetch income",
      error: error.message,
    });
  }
};

const updateMyIncome = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      amount,
      category,
      incomeDate,
      note,
    } = req.body;

    if (
      !title ||
      !amount ||
      !category ||
      !incomeDate
    ) {
      return res.status(400).json({
        message:
          "Title, amount, category, and date are required",
      });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({
        message:
          "Amount must be greater than zero",
      });
    }

    const income = await updateIncomeById(
      id,
      req.user.id,
      title.trim(),
      Number(amount),
      category,
      incomeDate,
      note?.trim() || null
    );

    if (!income) {
      return res.status(404).json({
        message: "Income record not found",
      });
    }

    try {
      await createUserNotification(
        req.user.id,
        "Income Updated",
        `${title.trim()} income was updated to ${amount}.`,
        "income_updated"
      );
    } catch (notificationError) {
      console.error(
        "Failed to create income update notification:",
        notificationError.message
      );
    }

    return res.status(200).json({
      message: "Income updated successfully",
      income,
    });
  } catch (error) {
    console.error("Update income error:", error);

    return res.status(500).json({
      message: "Failed to update income",
      error: error.message,
    });
  }
};

const deleteMyIncome = async (req, res) => {
  try {
    const { id } = req.params;

    const income = await deleteIncomeById(
      id,
      req.user.id
    );

    if (!income) {
      return res.status(404).json({
        message: "Income record not found",
      });
    }

    try {
      await createUserNotification(
        req.user.id,
        "Income Deleted",
        `${income.title || "Income"} was deleted successfully.`,
        "income_deleted"
      );
    } catch (notificationError) {
      console.error(
        "Failed to create income deletion notification:",
        notificationError.message
      );
    }

    return res.status(200).json({
      message: "Income deleted successfully",
      income,
    });
  } catch (error) {
    console.error("Delete income error:", error);

    return res.status(500).json({
      message: "Failed to delete income",
      error: error.message,
    });
  }
};

module.exports = {
  addIncome,
  getMyIncome,
  updateMyIncome,
  deleteMyIncome,
};