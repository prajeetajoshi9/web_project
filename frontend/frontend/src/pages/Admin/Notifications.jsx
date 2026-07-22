import {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Bell,
  CheckCheck,
  Trash2,
} from "lucide-react";

import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/adminNotifications.css";

function AdminNotifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] =
    useState([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [updatingId, setUpdatingId] =
    useState(null);

  const [markingAll, setMarkingAll] =
    useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadNotifications = async () => {
      try {
        const response = await API.get(
          "/notifications/getAll"
        );

        if (cancelled) {
          return;
        }

        setNotifications(
          response.data.notifications || []
        );

        setUnreadCount(
          Number(
            response.data.unreadCount || 0
          )
        );
      } catch (error) {
        if (cancelled) {
          return;
        }

        toast.error(
          error.response?.data?.message ||
            "Failed to load notifications"
        );

        if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          navigate("/login");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadNotifications();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const markAsRead = async (
    notificationId
  ) => {
    const currentNotification =
      notifications.find(
        (notification) =>
          notification.id === notificationId
      );

    if (
      !currentNotification ||
      currentNotification.is_read
    ) {
      return;
    }

    try {
      setUpdatingId(notificationId);

      const response = await API.put(
        `/notifications/markRead/${notificationId}`
      );

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === notificationId
            ? {
                ...notification,
                is_read: true,
              }
            : notification
        )
      );

      setUnreadCount((previous) =>
        Math.max(0, previous - 1)
      );

      toast.success(
        response.data.message ||
          "Notification marked as read"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update notification"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) {
      return;
    }

    try {
      setMarkingAll(true);

      const response = await API.put(
        "/notifications/markAllRead"
      );

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          is_read: true,
        }))
      );

      setUnreadCount(0);

      toast.success(
        response.data.message ||
          "All notifications marked as read"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update notifications"
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const deleteNotification = async (
    notificationId
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingId(notificationId);

      const notification =
        notifications.find(
          (item) =>
            item.id === notificationId
        );

      const response = await API.delete(
        `/notifications/delete/${notificationId}`
      );

      setNotifications((previous) =>
        previous.filter(
          (item) =>
            item.id !== notificationId
        )
      );

      if (
        notification &&
        !notification.is_read
      ) {
        setUnreadCount((previous) =>
          Math.max(0, previous - 1)
        );
      }

      toast.success(
        response.data.message ||
          "Notification deleted successfully"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete notification"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-notifications-loading">
        <div className="admin-notifications-loader" />

        <h2>Loading notifications...</h2>
      </div>
    );
  }

  return (
    <div className="admin-notifications-layout">
      <main className="admin-notifications-main">
        <header className="admin-notifications-header">
          <div>
            <button
              type="button"
              className="admin-notifications-back"
              onClick={() =>
                navigate("/admin/dashboard")
              }
              aria-label="Back to Dashboard"
              title="Back to Dashboard"
            >
              <ArrowLeft size={18} />
            </button>

            <p className="admin-notifications-label">
              ADMIN ALERTS
            </p>

            <h1>Notifications</h1>

            <p>
              Review account and system
              notifications.
            </p>
          </div>

          <button
            type="button"
            className="admin-mark-all-button"
            onClick={markAllAsRead}
            disabled={
              unreadCount === 0 ||
              markingAll
            }
          >
            <CheckCheck size={18} />

            {markingAll
              ? "Updating..."
              : "Mark All as Read"}
          </button>
        </header>

        <section className="admin-notifications-summary">
          <div>
            <Bell size={22} />

            <span>
              {notifications.length} total
            </span>
          </div>

          <strong>
            {unreadCount} unread
          </strong>
        </section>

        {notifications.length === 0 ? (
          <div className="admin-notifications-empty">
            <Bell size={48} />

            <h3>No notifications</h3>

            <p>
              New admin notifications will
              appear here.
            </p>
          </div>
        ) : (
          <section className="admin-notifications-list">
            {notifications.map(
              (notification) => (
                <article
                  key={notification.id}
                  className={
                    notification.is_read
                      ? "admin-notification-card"
                      : "admin-notification-card unread"
                  }
                >
                  <div className="admin-notification-icon">
                    <Bell size={20} />
                  </div>

                  <div className="admin-notification-content">
                    <div className="admin-notification-top">
                      <div>
                        <h3>
                          {notification.title ||
                            "Notification"}
                        </h3>

                        <p>
                          {notification.message ||
                            "No notification details available."}
                        </p>
                      </div>

                      <time>
                        {notification.created_at
                          ? new Date(
                              notification.created_at
                            ).toLocaleString()
                          : "-"}
                      </time>
                    </div>

                    <div className="admin-notification-actions">
                      {!notification.is_read && (
                        <button
                          type="button"
                          className="admin-notification-read"
                          disabled={
                            updatingId ===
                            notification.id
                          }
                          onClick={() =>
                            markAsRead(
                              notification.id
                            )
                          }
                        >
                          <CheckCheck size={16} />

                          {updatingId ===
                          notification.id
                            ? "Updating..."
                            : "Mark as Read"}
                        </button>
                      )}

                      <button
                        type="button"
                        className="admin-notification-delete"
                        disabled={
                          updatingId ===
                          notification.id
                        }
                        onClick={() =>
                          deleteNotification(
                            notification.id
                          )
                        }
                      >
                        <Trash2 size={16} />

                        {updatingId ===
                        notification.id
                          ? "Please wait..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>
                </article>
              )
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminNotifications;