const {
  getNotificationsByUser,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotificationById,
} = require("../model/notificationModel");

const getMyNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    const notifications =
      await getNotificationsByUser(userId);

    const unreadCount = notifications.filter(
      (notification) =>
        !notification.is_read
    ).length;

    return res.status(200).json({
      message:
        "Notifications fetched successfully",
      notifications,
      unreadCount,
    });
  } catch (error) {
    return res.status(500).json({
      message:
        "Failed to fetch notifications",
      error: error.message,
    });
  }
};

const markMyNotificationAsRead = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const notification =
      await markNotificationAsRead(
        id,
        userId
      );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      message:
        "Notification marked as read",
      notification,
    });
  } catch (error) {
    return res.status(500).json({
      message:
        "Failed to update notification",
      error: error.message,
    });
  }
};

const markAllMyNotificationsAsRead = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    const notifications =
      await markAllNotificationsAsRead(
        userId
      );

    return res.status(200).json({
      message:
        "All notifications marked as read",
      notifications,
    });
  } catch (error) {
    return res.status(500).json({
      message:
        "Failed to update notifications",
      error: error.message,
    });
  }
};

const deleteMyNotification = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const notification =
      await deleteNotificationById(
        id,
        userId
      );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      message:
        "Notification deleted successfully",
      notification,
    });
  } catch (error) {
    return res.status(500).json({
      message:
        "Failed to delete notification",
      error: error.message,
    });
  }
};

module.exports = {
  getMyNotifications,
  markMyNotificationAsRead,
  markAllMyNotificationsAsRead,
  deleteMyNotification,
};