jest.mock("../model/userModel", () => ({
    getUserById: jest.fn(),
  }));
  
  jest.mock("../middleware/verifyToken", () => ({
    verifyToken: (req, res, next) => {
      req.user = {
        id: 1,
        email: "john@gmail.com",
      };
      next();
    },
  }));
  
  const request = require("supertest");
  const app = require("../server");
  
  const {
    getUserById,
  } = require("../model/userModel");
  
  describe("GET /api/users/profile", () => {
  
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    test("should return profile successfully", async () => {
  
      const mockUser = {
        id: 1,
        name: "John",
        email: "john@gmail.com",
        contact: "9876543210",
      };
  
      getUserById.mockResolvedValue(mockUser);
  
      const res = await request(app)
        .get("/api/users/profile");
  
      expect(res.statusCode).toBe(200);
      expect(res.body.message)
        .toBe("Profile fetched successfully");
      expect(res.body.user.name)
        .toBe("John");
    });
  
    test("should return 404 if user not found", async () => {
  
      getUserById.mockResolvedValue(null);
  
      const res = await request(app)
        .get("/api/users/profile");
  
      expect(res.statusCode).toBe(404);
      expect(res.body.message)
        .toBe("User not found");
    });
  
    test("should return 500 if database fails", async () => {
  
      getUserById.mockRejectedValue(
        new Error("DB Error")
      );
  
      const res = await request(app)
        .get("/api/users/profile");
  
      expect(res.statusCode).toBe(500);
      expect(res.body.message)
        .toBe("Profile fetch failed");
    });
  
  });