const adminOnly = (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          message: "Unauthorized access",
        });
      }
  
      if (req.user.role !== "admin") {
        return res.status(403).json({
          message: "Admin access only",
        });
      }
  
      next();
    } catch (error) {
      return res.status(500).json({
        message: "Failed to verify admin access",
        error: error.message,
      });
    }
  };
  
  module.exports = {
    adminOnly,
  };