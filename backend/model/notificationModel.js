const pool = require("../database/db");

const createNotification = async (
  userId,
  title,
  message,
  type
) => {
  const result = await pool.query(
    `
      INSERT INTO notifications (
        user_id,
        title,
        message,
        type,
        is_read,
        created_at
      )
      VALUES ($1, $2, $3, $4, FALSE, NOW())
      RETURNING *
    `,
    [userId, title, message, type]
  );

  return result.rows[0];
};

const createUserNotification = async (
  userId,
  title,
  message,
  type
) => {
  return createNotification(
    userId,
    title,
    message,
    type
  );
};

const getNotificationsByUser = async (
  userId
) => {
  const result = await pool.query(
    `
      SELECT *
      FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
    `,
    [userId]
  );

  return result.rows;
};

const markNotificationAsRead = async (
  notificationId,
  userId
) => {
  const result = await pool.query(
    `
      UPDATE notifications
      SET is_read = TRUE
      WHERE id = $1
        AND user_id = $2
      RETURNING *
    `,
    [notificationId, userId]
  );

  return result.rows[0];
};

const markAllNotificationsAsRead = async (
  userId
) => {
  const result = await pool.query(
    `
      UPDATE notifications
      SET is_read = TRUE
      WHERE user_id = $1
        AND is_read = FALSE
      RETURNING *
    `,
    [userId]
  );

  return result.rows;
};

const deleteNotificationById = async (
  notificationId,
  userId
) => {
  const result = await pool.query(
    `
      DELETE FROM notifications
      WHERE id = $1
        AND user_id = $2
      RETURNING *
    `,
    [notificationId, userId]
  );

  return result.rows[0];
};

const notificationExists = async (
  userId,
  type
) => {
  const result = await pool.query(
    `
      SELECT id
      FROM notifications
      WHERE user_id = $1
        AND type = $2
        AND created_at >= DATE_TRUNC(
          'month',
          CURRENT_DATE
        )
      LIMIT 1
    `,
    [userId, type]
  );

  return Boolean(result.rows[0]);
};

const getAdminUsers = async () => {
  const result = await pool.query(
    `
      SELECT id
      FROM users
      WHERE role = 'admin'
        AND is_blocked = FALSE
    `
  );

  return result.rows;
};

const createAdminNotifications = async (
  title,
  message,
  type = "admin"
) => {
  const admins = await getAdminUsers();

  const notifications = [];

  for (const admin of admins) {
    const notification =
      await createNotification(
        admin.id,
        title,
        message,
        type
      );

    notifications.push(notification);
  }

  return notifications;
};

module.exports = {
  createNotification,
  createUserNotification,
  createAdminNotifications,
  getNotificationsByUser,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotificationById,
  notificationExists,
};