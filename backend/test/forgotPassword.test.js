jest.mock("../model/userModel", () => ({
  createUser: jest.fn(),
  existingUser: jest.fn(),
  getUserById: jest.fn(),
  updateUserProfile: jest.fn(),
  updateUserPassword: jest.fn(),
  updateUserSettings: jest.fn(),
  deleteUserById: jest.fn(),
  savePasswordResetToken: jest.fn(),
  getUserByResetToken: jest.fn(),
  resetUserPassword: jest.fn(),
}));

jest.mock("../model/notificationModel", () => ({
  createAdminNotifications: jest.fn(),
}));

jest.mock("../utils/sendEmail", () => jest.fn());

jest.mock("../middleware/upload", () => ({
  single: () => (req, res, next) => next(),
}));

const request = require("supertest");
const app = require("../server");
const sendEmail = require("../utils/sendEmail");
const { existingUser, savePasswordResetToken } = require("../model/userModel");

describe("POST /api/users/forgotPassword", () => {
  afterEach(() => jest.clearAllMocks());

  test("should send password reset link successfully", async () => {
    existingUser.mockResolvedValue({ id: 1, name: "ABC", email: "abc@test.com" });
    savePasswordResetToken.mockResolvedValue(true);
    sendEmail.mockResolvedValue(true);

    const res = await request(app)
      .post("/api/users/forgotPassword")
      .send({ email: "abc@test.com" });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Password reset link has been sent to your email");
    expect(savePasswordResetToken).toHaveBeenCalled();
    expect(sendEmail).toHaveBeenCalled();
  });

  test("should return 400 when email is missing", async () => {
    const res = await request(app)
      .post("/api/users/forgotPassword")
      .send({});

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Email is required");
  });

  test("should return 404 when account is not found", async () => {
    existingUser.mockResolvedValue(null);

    const res = await request(app)
      .post("/api/users/forgotPassword")
      .send({ email: "unknown@test.com" });

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe("No account was found with this email");
  });

  test("should return 500 when email sending fails", async () => {
    existingUser.mockResolvedValue({ id: 1, name: "ABC", email: "abc@test.com" });
    savePasswordResetToken.mockResolvedValue(true);
    sendEmail.mockRejectedValue(new Error("Email service error"));

    const res = await request(app)
      .post("/api/users/forgotPassword")
      .send({ email: "abc@test.com" });

    expect(res.statusCode).toBe(500);
    expect(res.body.message).toBe("Failed to send password reset link");
  });
});
