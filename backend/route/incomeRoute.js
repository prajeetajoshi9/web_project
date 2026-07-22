const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/verifyToken");

const {
  addIncome,
  getMyIncome,
  updateMyIncome,
  deleteMyIncome,
} = require("../controller/incomeController");

router.post("/create", verifyToken, addIncome);
router.get("/getAll", verifyToken, getMyIncome);
router.put("/update/:id", verifyToken, updateMyIncome);
router.delete("/delete/:id", verifyToken, deleteMyIncome);

module.exports = router;