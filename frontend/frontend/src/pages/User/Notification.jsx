import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCheck,
  Trash2,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/notification.css";

function Notification() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await API.get(
          "/notifications/getAll",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setNotifications(
          response.data.notifications || []
        );
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to load notifications"
        );
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  const markAsRead = async (notificationId) => {
    try {
      setUpdatingId(notificationId);

      const response = await API.put(
        `/notifications/markRead/${notificationId}`,
        {},
        getAuthConfig()
      );

      setNotifications((previousNotifications) =>
        previousNotifications.map((notification) =>
          notification.id === notificationId
            ? {
                ...notification,
                is_read: true,
              }
            : notification
        )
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
    try {
      setMarkingAll(true);

      const response = await API.put(
        "/notifications/markAllRead",
        {},
        getAuthConfig()
      );

      setNotifications((previousNotifications) =>
        previousNotifications.map((notification) => ({
          ...notification,
          is_read: true,
        }))
      );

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

  const deleteNotification = async (notificationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingId(notificationId);

      const response = await API.delete(
        `/notifications/delete/${notificationId}`,
        getAuthConfig()
      );

      setNotifications((previousNotifications) =>
        previousNotifications.filter(
          (notification) =>
            notification.id !== notificationId
        )
      );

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

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  if (loading) {
    return (
      <div className="notification-loading">
        <h2>Loading notifications...</h2>
      </div>
    );
  }

  return (
    <div className="notification-page">
      <header className="notification-header">
        <div>
          <Link
            to="/dashboard"
            className="notification-back"
          >
            <ArrowLeft size={18} />
            
          </Link>

          <h1>Notifications</h1>

          <p>
            View your budget warnings and account alerts.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            className="notification-mark-all"
            onClick={markAllAsRead}
            disabled={markingAll}
          >
            <CheckCheck size={18} />

            {markingAll
              ? "Updating..."
              : "Mark All as Read"}
          </button>
        )}
      </header>

      <section className="notification-list">
        {notifications.length === 0 ? (
          <div className="notification-empty">
            <Bell size={46} />

            <h2>No notifications</h2>

            <p>
              Your budget warnings and alerts will appear here.
            </p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={
                notification.is_read
                  ? "notification-card"
                  : "notification-card notification-unread"
              }
            >
              <div className="notification-icon">
                <Bell size={21} />
              </div>

              <div className="notification-content">
                <div className="notification-title-row">
                  <div>
                    <h3>{notification.title}</h3>

                    {!notification.is_read && (
                      <span className="notification-new">
                        New
                      </span>
                    )}
                  </div>

                  <div className="notification-actions">
                    {!notification.is_read && (
                      <button
                        type="button"
                        className="notification-read-button"
                        title="Mark as read"
                        disabled={updatingId === notification.id}
                        onClick={() =>
                          markAsRead(notification.id)
                        }
                      >
                        <Check size={17} />
                      </button>
                    )}

                    <button
                      type="button"
                      className="notification-delete-button"
                      title="Delete notification"
                      disabled={updatingId === notification.id}
                      onClick={() =>
                        deleteNotification(notification.id)
                      }
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <p>{notification.message}</p>

                <small>
                  {notification.created_at
                    ? new Date(
                        notification.created_at
                      ).toLocaleString()
                    : ""}
                </small>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default Notification;