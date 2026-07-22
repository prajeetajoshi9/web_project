jest.mock("../model/incomeModel", () => ({
  createIncome: jest.fn(),
  getIncomeByUser: jest.fn(),
  updateIncomeById: jest.fn(),
  deleteIncomeById: jest.fn(),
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
  createIncome,
  getIncomeByUser,
  updateIncomeById,
  deleteIncomeById,
} = require("../model/incomeModel");

describe("Income API", () => {
  afterEach(() => jest.clearAllMocks());

  test("should add income successfully", async () => {
    createIncome.mockResolvedValue({
      id: 1,
      title: "Salary",
      amount: 50000,
      category: "Salary",
      income_date: "2026-07-01",
    });

    const res = await request(app)
      .post("/api/income/create")
      .send({
        title: "Salary",
        amount: 50000,
        category: "Salary",
        incomeDate: "2026-07-01",
        note: "Monthly salary",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe("Income added successfully");
  });

  test("should return 400 for invalid income amount", async () => {
    const res = await request(app)
      .post("/api/income/create")
      .send({
        title: "Salary",
        amount: -100,
                category: "Salary",
        incomeDate: "2026-07-01",
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Amount must be greater than zero");
  });

  test("should fetch all income successfully", async () => {
    getIncomeByUser.mockResolvedValue([{ id: 1, title: "Salary", amount: 50000 }]);

    const res = await request(app).get("/api/income/getAll");

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Income fetched successfully");
    expect(res.body.income).toHaveLength(1);
  });

  test("should update income successfully", async () => {
    updateIncomeById.mockResolvedValue({ id: 1, title: "Updated Salary", amount: 55000 });

    const res = await request(app)
      .put("/api/income/update/1")
      .send({
        title: "Updated Salary",
        amount: 55000,
        category: "Salary",
        incomeDate: "2026-07-01",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Income updated successfully");
  });

  test("should delete income successfully", async () => {
    deleteIncomeById.mockResolvedValue({ id: 1, title: "Salary", amount: 50000 });

    const res = await request(app).delete("/api/income/delete/1");

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Income deleted successfully");
  });
});
