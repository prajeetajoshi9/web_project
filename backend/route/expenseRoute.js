const express = require("express");
const router = express.Router();

const {
  addExpense,
  getMyExpenses,
  updateMyExpense,
  deleteMyExpense,
} = require("../controller/expenseController");

const {
  verifyToken,
} = require("../middleware/verifyToken");

router.post("/create", verifyToken, addExpense);

router.get("/getAll", verifyToken, getMyExpenses);

router.put(
  "/update/:id",
  verifyToken,
  updateMyExpense
);

router.delete(
  "/delete/:id",
  verifyToken,
  deleteMyExpense
);

module.exports = router;