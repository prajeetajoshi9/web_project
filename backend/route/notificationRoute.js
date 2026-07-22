const express = require("express");
const router = express.Router();

const {
  getMyNotifications,
  markMyNotificationAsRead,
  markAllMyNotificationsAsRead,
  deleteMyNotification,
} = require("../controller/notificationController");

const {
  verifyToken,
} = require("../middleware/verifyToken");

router.get(
  "/getAll",
  verifyToken,
  getMyNotifications
);

router.put(
  "/markRead/:id",
  verifyToken,
  markMyNotificationAsRead
);

router.put(
  "/markAllRead",
  verifyToken,
  markAllMyNotificationsAsRead
);

router.delete(
  "/delete/:id",
  verifyToken,
  deleteMyNotification
);

module.exports = router;