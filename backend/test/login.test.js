// Mock the user model functions used by login
jest.mock("../model/userModel", () => ({
    existingUser: jest.fn(),
    createUser: jest.fn(),
    getUserById: jest.fn(),
    updateUserProfile: jest.fn(),
    updateUserPassword: jest.fn(),
    updateUserSettings: jest.fn(),
    deleteUserById: jest.fn(),
    savePasswordResetToken: jest.fn(),
    getUserByResetToken: jest.fn(),
    resetUserPassword: jest.fn(),
  }));
  
  // Mock notification model
  jest.mock("../model/notificationModel", () => ({
    createAdminNotifications: jest.fn(),
  }));
  
  // Mock bcrypt and JWT
  jest.mock("bcrypt");
  jest.mock("jsonwebtoken");
  
  // Mock image upload middleware
  jest.mock("../middleware/upload", () => ({
    single: () => (req, res, next) => {
      req.file = null;
      next();
    },
  }));
  
  const request = require("supertest");
  const app = require("../server");
  
  const bcrypt = require("bcrypt");
  const jwt = require("jsonwebtoken");
  
  const {
    existingUser,
  } = require("../model/userModel");
  
  describe("POST /api/users/login", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    // Test 1 — successful login
    test("should return 200 and token when login is successful", async () => {
      existingUser.mockResolvedValue({
        id: 1,
        name: "ABC",
        email: "abc@test.com",
        contact: "9876543210",
        password: "hashedPassword",
        role: "user",
        is_blocked: false,
      });
  
      bcrypt.compare.mockResolvedValue(true);
  
      jwt.sign.mockReturnValue("fake-jwt-token");
  
      const response = await request(app)
        .post("/api/users/login")
        .send({
          email: "abc@test.com",
          password: "password123",
        });
  
      expect(response.statusCode).toBe(200);
  
      expect(response.body.message).toBe(
        "Login successful"
      );
  
      expect(response.body.token).toBe(
        "fake-jwt-token"
      );
  
      expect(response.body.user.email).toBe(
        "abc@test.com"
      );
  
      expect(
        response.body.user.password
      ).toBeUndefined();
    });
  
    // Test 2 — missing email
    test("should return 400 when email is missing", async () => {
      const response = await request(app)
        .post("/api/users/login")
        .send({
          password: "password123",
        });
  
      expect(response.statusCode).toBe(400);
  
      expect(response.body.message).toBe(
        "Email and password are required"
      );
    });
  
    // Test 3 — missing password
    test("should return 400 when password is missing", async () => {
      const response = await request(app)
        .post("/api/users/login")
        .send({
          email: "abc@test.com",
        });
  
      expect(response.statusCode).toBe(400);
  
      expect(response.body.message).toBe(
        "Email and password are required"
      );
    });
  
    // Test 4 — email is not registered
    test("should return 404 when email is not registered", async () => {
      existingUser.mockResolvedValue(null);
  
      const response = await request(app)
        .post("/api/users/login")
        .send({
          email: "unknown@test.com",
          password: "password123",
        });
  
      expect(response.statusCode).toBe(404);
  
      expect(response.body.message).toBe(
        "Email is not registered"
      );
    });
  
    // Test 5 — incorrect password
    test("should return 401 when password is incorrect", async () => {
      existingUser.mockResolvedValue({
        id: 1,
        name: "ABC",
        email: "abc@test.com",
        password: "hashedPassword",
        role: "user",
        is_blocked: false,
      });
  
      bcrypt.compare.mockResolvedValue(false);
  
      const response = await request(app)
        .post("/api/users/login")
        .send({
          email: "abc@test.com",
          password: "wrongPassword",
        });
  
      expect(response.statusCode).toBe(401);
  
      expect(response.body.message).toBe(
        "Invalid password"
      );
    });
  });