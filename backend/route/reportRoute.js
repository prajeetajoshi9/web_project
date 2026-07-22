const express = require("express");

const router = express.Router();

const { getReport } = require("../controller/reportController");

const { verifyToken } = require("../middleware/verifyToken");

router.get(
  "/generate",
  verifyToken,
  getReport
);

module.exports = router;