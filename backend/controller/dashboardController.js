const {
  getTotalIncome,
  getTotalExpense,
  getCurrentBudget,
  getRecentTransactions,
  getCurrentMonthExpense,
  getPreviousMonthExpense,
} = require("../model/dashboardModel");
  
  const {
    getExpensesByUser,
  } = require("../model/expenseModel");
  
  const getDashboardSummary = async (req, res) => {
    try {
      const userId = req.user.id;
  
      const totalIncome =
        await getTotalIncome(userId);
  
      const totalExpense =
        await getTotalExpense(userId);
  
      const currentBudget =
        await getCurrentBudget(userId);
  
      const recentTransactions =
        await getRecentTransactions(userId);
  
      const currentMonthExpense =
        await getCurrentMonthExpense(userId);
  
      const previousMonthExpense =
        await getPreviousMonthExpense(userId);
  
      const balance =
        Number(totalIncome) - Number(totalExpense);
  
      const budgetRemaining =
        Number(currentBudget) - Number(currentMonthExpense);
  
      const budgetUsed =
        Number(currentBudget) > 0
          ? (Number(currentMonthExpense) /
              Number(currentBudget)) *
            100
          : 0;
  
      let expenseChangePercentage = 0;
  
      if (Number(previousMonthExpense) > 0) {
        expenseChangePercentage =
          ((Number(currentMonthExpense) -
            Number(previousMonthExpense)) /
            Number(previousMonthExpense)) *
          100;
      } else if (Number(currentMonthExpense) > 0) {
        expenseChangePercentage = 100;
      }
  
      return res.status(200).json({
        message:
          "Dashboard summary fetched successfully",
  
        summary: {
          totalIncome: Number(totalIncome),
          totalExpense: Number(totalExpense),
          currentBudget: Number(currentBudget),
          balance,
          budgetUsed,
          budgetRemaining,
          currentMonthExpense:
            Number(currentMonthExpense),
          previousMonthExpense:
            Number(previousMonthExpense),
          expenseChangePercentage:
            Number(
              expenseChangePercentage.toFixed(1)
            ),
        },
  
        recentTransactions,
      });
    } catch (error) {
      return res.status(500).json({
        message: "Failed to load dashboard",
        error: error.message,
      });
    }
  };
  
  module.exports = {
    getDashboardSummary,
  };