jest.mock("../model/budgetModel", () => ({
  createBudget: jest.fn(),
  getBudgetsByUser: jest.fn(),
  updateBudgetById: jest.fn(),
  deleteBudgetById: jest.fn(),
}));

jest.mock("../model/notificationModel", () => ({
  createUserNotification: jest.fn(),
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
  createBudget,
  getBudgetsByUser,
  updateBudgetById,
  deleteBudgetById,
} = require("../model/budgetModel");

describe("Budget API", () => {
  afterEach(() => jest.clearAllMocks());

  test("should add budget successfully", async () => {
    createBudget.mockResolvedValue({
      id: 1,
      title: "Monthly Budget",
      amount: 20000,
      month: "July",
      year: 2026,
    });

    const res = await request(app)
      .post("/api/budget/create")
      .send({ title: "Monthly Budget", amount: 20000, month: "July", year: 2026 });

      expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe("Budget added successfully");
  });

  test("should return 400 for invalid budget amount", async () => {
    const res = await request(app)
      .post("/api/budget/create")
      .send({ title: "Monthly Budget", amount: -100, month: "July", year: 2026 });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Budget amount must be greater than zero");
  });

  test("should fetch budgets successfully", async () => {
    getBudgetsByUser.mockResolvedValue([
      { id: 1, title: "Monthly Budget", amount: 20000, month: "July", year: 2026 },
    ]);

    const res = await request(app).get("/api/budget/getAll");

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Budgets fetched successfully");
    expect(res.body.budgets).toHaveLength(1);
  });

  test("should update budget successfully", async () => {
    updateBudgetById.mockResolvedValue({
      id: 1,
      title: "Updated Budget",
      amount: 25000,
      month: "July",
      year: 2026,
    });

    const res = await request(app)
      .put("/api/budget/update/1")
      .send({ title: "Updated Budget", amount: 25000, month: "July", year: 2026 });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Budget updated successfully");
  });

  test("should delete budget successfully", async () => {
    deleteBudgetById.mockResolvedValue({
      id: 1,
      title: "Monthly Budget",
      amount: 20000,
      month: "July",
      year: 2026,
    });

    const res = await request(app).delete("/api/budget/delete/1");

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Budget deleted successfully");
  });
});
