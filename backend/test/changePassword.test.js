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

jest.mock("../middleware/verifyToken", () => ({
  verifyToken: (req, res, next) => {
    req.user = { id: 1, email: "abc@test.com", role: "user" };
    next();
  },
}));

jest.mock("../middleware/upload", () => ({
  single: () => (req, res, next) => next(),
}));

jest.mock("bcrypt");

const request = require("supertest");
const app = require("../server");
const bcrypt = require("bcrypt");
const { existingUser, updateUserPassword } = require("../model/userModel");

describe("PUT /api/users/changePassword", () => {
  afterEach(() => jest.clearAllMocks());

  test("should change password successfully", async () => {
    existingUser.mockResolvedValue({ id: 1, email: "abc@test.com", password: "oldHash" });
    bcrypt.compare
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);
    bcrypt.hash.mockResolvedValue("newHash");
    updateUserPassword.mockResolvedValue(true);

    const res = await request(app)
      .put("/api/users/changePassword")
      .send({
        currentPassword: "password123",
        newPassword: "newpassword123",
        confirmPassword: "newpassword123",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Password changed successfully");
    expect(updateUserPassword).toHaveBeenCalledWith(1, "newHash");
  });

  test("should return 400 when password fields are missing", async () => {
    const res = await request(app)
      .put("/api/users/changePassword")
      .send({ currentPassword: "password123" });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("All password fields are required");
  });

  test("should return 400 when passwords do not match", async () => {
    const res = await request(app)
      .put("/api/users/changePassword")
      .send({
        currentPassword: "password123",
        newPassword: "newpassword123",
        confirmPassword: "different123",
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("New passwords do not match");
  });

  test("should return 401 when current password is incorrect", async () => {
    existingUser.mockResolvedValue({ id: 1, email: "abc@test.com", password: "oldHash" });
    bcrypt.compare.mockResolvedValue(false);

    const res = await request(app)
      .put("/api/users/changePassword")
      .send({
        currentPassword: "wrongpassword",
        newPassword: "newpassword123",
        confirmPassword: "newpassword123",
      });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Current password is incorrect");
  });
});
