jest.mock("../model/expenseModel", () => ({
  createExpense: jest.fn(),
  getExpensesByUser: jest.fn(),
  updateExpenseById: jest.fn(),
  deleteExpenseById: jest.fn(),
  createUserNotification: jest.fn(),
  createAdminNotifications: jest.fn(),
}));

jest.mock("../model/notificationModel", () => ({
  createNotification: jest.fn(),
  notificationExists: jest.fn(),
}));

jest.mock("../model/dashboardModel", () => ({
  getCurrentBudget: jest.fn(),
  getTotalExpense: jest.fn(),
}));

jest.mock("../middleware/verifyToken", () => ({
  verifyToken: (req, res, next) => {
    req.user = { id: 1, email: "abc@test.com", role: "user" };
    next();
  },
}));

const request = require("supertest");
const app = require("../server");
const {
  createExpense,
  getExpensesByUser,
  updateExpenseById,
  deleteExpenseById,
} = require("../model/expenseModel");
const { getCurrentBudget, getTotalExpense } = require("../model/dashboardModel");

describe("Expense API", () => {
  beforeEach(() => {
    getCurrentBudget.mockResolvedValue(10000);
    getTotalExpense.mockResolvedValue(3000);
  });

  afterEach(() => jest.clearAllMocks());

  test("should add expense successfully", async () => {
    createExpense.mockResolvedValue({ id: 1, title: "Food", amount: 500 });

    const res = await request(app)
      .post("/api/expense/create")
      .send({
        title: "Food",
        amount: 500,
        category: "Food",
        expenseDate: "2026-07-01",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe("Expense added successfully");
    expect(res.body.budgetStatus.exceeded).toBe(false);
  });

  test("should return 400 for invalid expense amount", async () => {
    const res = await request(app)
      .post("/api/expense/create")
      .send({
        title: "Food",
        amount: -100,
        category: "Food",
        expenseDate: "2026-07-01",
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Amount must be greater than zero");
  });

  test("should fetch expenses successfully", async () => {
    getExpensesByUser.mockResolvedValue([{ id: 1, title: "Food", amount: 500 }]);

    const res = await request(app).get("/api/expense/getAll");

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Expenses fetched successfully");
    expect(res.body.expenses).toHaveLength(1);
  });

  test("should update expense successfully", async () => {
    updateExpenseById.mockResolvedValue({ id: 1, title: "Groceries", amount: 700 });

    const res = await request(app)
      .put("/api/expense/update/1")
      .send({
        title: "Groceries",
        amount: 700,
        category: "Food",
        expenseDate: "2026-07-02",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Expense updated successfully");
  });

  test("should delete expense successfully", async () => {
    deleteExpenseById.mockResolvedValue({ id: 1, title: "Food", amount: 500 });

    const res = await request(app).delete("/api/expense/delete/1");

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Expense deleted successfully");
  });
});
