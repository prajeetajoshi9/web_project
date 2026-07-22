require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const userRoute = require("./route/userRoute");
const incomeRoute = require("./route/incomeRoute");
const expenseRoute = require("./route/expenseRoute");
const budgetRoute = require("./route/budgetRoute");
const dashboardRoute = require("./route/dashboardRoute");
const reportRoute = require("./route/reportRoute");
const notificationRoute = require("./route/notificationRoute");

const adminRoute = require("./route/adminRoute");

require("./database/db");

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

app.get("/", (req, res) => {
  res.send("Budget Buddy Backend Running");
});

app.use("/api/users", userRoute);
app.use("/api/income", incomeRoute);
app.use("/api/expense", expenseRoute);
app.use("/api/budget", budgetRoute);
app.use("/api/dashboard", dashboardRoute);
app.use("/api/report", reportRoute);
app.use("/api/notifications", notificationRoute);

app.use("/api/admin", adminRoute);


app.use((error, req, res, next) => {
  console.error(error);

  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({
      message: "Invalid JSON request body",
    });
  }

  return res.status(500).json({
    message: error.message || "Internal server error",
  });
});

// Start server only when running normally
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);

    console.log(
      "Email user loaded:",
      Boolean(process.env.EMAIL_USER)
    );

    console.log(
      "Email password length:",
      process.env.EMAIL_PASSWORD
        ?.replace(/\s+/g, "")
        .length
    );
  });
}

// Export app for Jest & Supertest
module.exports = app;