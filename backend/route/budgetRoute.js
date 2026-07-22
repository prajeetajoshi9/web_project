const express = require("express");

const router = express.Router();

const {
  verifyToken,
} = require("../middleware/verifyToken");

const {
  addBudget,
  getMyBudgets,
  updateMyBudget,
  deleteMyBudget,
} = require("../controller/budgetController");

router.post(
  "/create",
  verifyToken,
  addBudget
);

router.get(
  "/getAll",
  verifyToken,
  getMyBudgets
);

router.put(
  "/update/:id",
  verifyToken,
  updateMyBudget
);

router.delete(
  "/delete/:id",
  verifyToken,
  deleteMyBudget
);

module.exports = router;