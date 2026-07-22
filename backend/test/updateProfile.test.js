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
  single: () => (req, res, next) => {
    req.file = null;
    next();
  },
}));

const request = require("supertest");
const app = require("../server");
const { updateUserProfile } = require("../model/userModel");

describe("PUT /api/users/updateProfile", () => {
  afterEach(() => jest.clearAllMocks());

  test("should update profile successfully", async () => {
    updateUserProfile.mockResolvedValue({
      id: 1,
      name: "ABC Updated",
      email: "abc@test.com",
      contact: "9876543210",
      image: null,
    });

    const res = await request(app)
      .put("/api/users/updateProfile")
      .send({ name: "ABC Updated", contact: "9876543210" });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Profile updated successfully");
    expect(res.body.user.name).toBe("ABC Updated");
  });

  test("should return 400 when fields are missing", async () => {
    const res = await request(app)
      .put("/api/users/updateProfile")
      .send({ name: "ABC" });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Name and contact are required");
  });

  test("should return 400 for invalid contact", async () => {
    const res = await request(app)
      .put("/api/users/updateProfile")
      .send({ name: "ABC", contact: "12345" });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Contact number must be exactly 10 digits");
  });

  test("should return 404 when user is not found", async () => {
    updateUserProfile.mockResolvedValue(null);

    const res = await request(app)
      .put("/api/users/updateProfile")
      .send({ name: "ABC", contact: "9876543210" });

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe("User not found");
  });
});
