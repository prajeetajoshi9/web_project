const express = require("express");
const router = express.Router();

const {
  getDashboardSummary,
} = require("../controller/dashboardController");

const {
  verifyToken,
} = require("../middleware/verifyToken");

router.get(
  "/summary",
  verifyToken,
  getDashboardSummary
);

module.exports = router;