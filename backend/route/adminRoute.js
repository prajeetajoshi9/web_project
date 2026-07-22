const express = require("express");
const router = express.Router();

const {
  getAdminDashboard,
  getAllUsers,
  blockUser,
  unblockUser,
  deleteUser,
  getAdminActivity,
  getAdminReports,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
  updateAdminSettings,
} = require("../controller/adminController");

const {
  getMyNotifications,
  markMyNotificationAsRead,
  markAllMyNotificationsAsRead,
  deleteMyNotification,
} = require("../controller/notificationController");

const upload = require("../middleware/upload");

const {
  verifyToken,
} = require("../middleware/verifyToken");

const {
  adminOnly,
} = require("../middleware/adminMiddleware");

router.use(verifyToken, adminOnly);

router.get("/dashboard", getAdminDashboard);
router.get("/users", getAllUsers);
router.patch("/users/block/:id", blockUser);
router.patch("/users/unblock/:id", unblockUser);
router.delete("/users/delete/:id", deleteUser);
router.get("/activity", getAdminActivity);
router.get("/reports", getAdminReports);
router.get("/profile", getAdminProfile);

router.put(
  "/profile",
  upload.single("image"),
  updateAdminProfile
);

router.put(
  "/change-password",
  changeAdminPassword
);

router.put(
  "/settings",
  updateAdminSettings
);

router.get(
  "/notifications",
  getMyNotifications
);

router.put(
  "/notifications/read-all",
  markAllMyNotificationsAsRead
);

router.put(
  "/notifications/:id/read",
  markMyNotificationAsRead
);

router.delete(
  "/notifications/:id",
  deleteMyNotification
);

module.exports = router;