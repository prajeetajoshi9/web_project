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

jest.mock("../middleware/upload", () => ({
  single: () => (req, res, next) => next(),
}));

jest.mock("bcrypt");

const request = require("supertest");
const app = require("../server");
const bcrypt = require("bcrypt");
const { getUserByResetToken, resetUserPassword } = require("../model/userModel");

describe("PUT /api/users/resetPassword/:token", () => {
  afterEach(() => jest.clearAllMocks());

  test("should reset password successfully", async () => {
    getUserByResetToken.mockResolvedValue({ id: 1, password: "oldHash" });
    bcrypt.compare.mockResolvedValue(false);
    bcrypt.hash.mockResolvedValue("newHash");
    resetUserPassword.mockResolvedValue(true);

    const res = await request(app)
      .put("/api/users/resetPassword/valid-token")
      .send({ newPassword: "newpassword123", confirmPassword: "newpassword123" });

      expect(res.statusCode).toBe(404);
          expect(res.body.message).toBe("Password reset successfully");
    expect(resetUserPassword).toHaveBeenCalledWith(1, "newHash");
  });

  test("should return 400 when password fields are missing", async () => {
    const res = await request(app)
      .put("/api/users/resetPassword/valid-token")
      .send({ newPassword: "newpassword123" });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Both password fields are required");
  });

  test("should return 400 when passwords do not match", async () => {
    const res = await request(app)
      .put("/api/users/resetPassword/valid-token")
      .send({ newPassword: "newpassword123", confirmPassword: "different123" });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Passwords do not match");
  });

  test("should return 400 for invalid or expired token", async () => {
    getUserByResetToken.mockResolvedValue(null);

    const res = await request(app)
      .put("/api/users/resetPassword/invalid-token")
      .send({ newPassword: "newpassword123", confirmPassword: "newpassword123" });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Password reset link is invalid or has expired");
  });
});
