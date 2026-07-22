// Mock database model
jest.mock("../model/userModel", () => ({
    createUser: jest.fn(),
    existingUser: jest.fn(),
  }));
  
  // Mock notification model
  jest.mock("../model/notificationModel", () => ({
    createAdminNotifications: jest.fn(),
  }));
  
  // Mock bcrypt
  jest.mock("bcrypt");
  
  // Mock upload middleware
  jest.mock("../middleware/upload", () => ({
    single: () => (req, res, next) => {
      req.file = null;
      next();
    },
  }));
  
  const request = require("supertest");
  const app = require("../server");
  
  const bcrypt = require("bcrypt");
  
  const {
    createUser,
    existingUser,
  } = require("../model/userModel");
  
  describe("POST /api/users/register", () => {
  
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    // Test 1
    test("should register user successfully", async () => {
  
      existingUser.mockResolvedValue(null);
  
      bcrypt.hash.mockResolvedValue("hashedPassword");
  
      createUser.mockResolvedValue({
        id: 1,
        name: "ABC",
        email: "abc@test.com",
        contact: "9876543210",
        image: null,
      });
  
      const res = await request(app)
        .post("/api/users/register")
        .send({
          name: "ABC",
          email: "abc@test.com",
          contact: "9876543210",
          password: "password123",
        });
  
      expect(res.statusCode).toBe(201);
      expect(res.body.message).toBe("Registration successful");
    });
  
    // Test 2
    test("should return 400 if fields are missing", async () => {
  
      const res = await request(app)
        .post("/api/users/register")
        .send({
          email: "abc@test.com",
          password: "password123",
        });
  
      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBe("All fields are required");
    });
  
    // Test 3
    test("should return 400 for invalid email", async () => {
  
      const res = await request(app)
        .post("/api/users/register")
        .send({
          name: "ABC",
          email: "abc",
          contact: "9876543210",
          password: "password123",
        });
  
      expect(res.statusCode).toBe(400);
      expect(res.body.message)
        .toBe("Please enter a valid email address");
    });
  
    // Test 4
    test("should return 400 for invalid contact", async () => {
  
      const res = await request(app)
        .post("/api/users/register")
        .send({
          name: "ABC",
          email: "abc@test.com",
          contact: "12345",
          password: "password123",
        });
  
      expect(res.statusCode).toBe(400);
      expect(res.body.message)
        .toBe("Contact number must be exactly 10 digits");
    });
  
    // Test 5
    test("should return 409 if email already exists", async () => {
  
      existingUser.mockResolvedValue({
        id: 1,
        email: "abc@test.com",
      });
  
      const res = await request(app)
        .post("/api/users/register")
        .send({
          name: "ABC",
          email: "abc@test.com",
          contact: "9876543210",
          password: "password123",
        });
  
      expect(res.statusCode).toBe(409);
      expect(res.body.message)
        .toBe("Email is already registered");
    });
  
  });