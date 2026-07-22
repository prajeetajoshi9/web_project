import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Ban,
  CheckCircle,
  Search,
  Trash2,
  UserCheck,
  Users as UsersIcon,
} from "lucide-react";

import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/adminUsers.css";

function Users() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [searchText, setSearchText] =
    useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");
  const [loading, setLoading] =
    useState(true);
  const [updatingId, setUpdatingId] =
    useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchUsers = async () => {
      try {
        const response = await API.get(
          "/admin/users"
        );

        if (cancelled) {
          return;
        }

        setUsers(response.data.users || []);
      } catch (error) {
        if (cancelled) {
          return;
        }

        toast.error(
          error.response?.data?.message ||
            "Failed to load users"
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

    fetchUsers();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const filteredUsers = useMemo(() => {
    const searchValue = searchText
      .trim()
      .toLowerCase();

    return users.filter((user) => {
      const name = String(
        user.name || ""
      ).toLowerCase();

      const email = String(
        user.email || ""
      ).toLowerCase();

      const contact = String(
        user.contact || ""
      ).toLowerCase();

      const matchesSearch =
        !searchValue ||
        name.includes(searchValue) ||
        email.includes(searchValue) ||
        contact.includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" &&
          !user.is_blocked) ||
        (statusFilter === "blocked" &&
          user.is_blocked);

      return matchesSearch && matchesStatus;
    });
  }, [users, searchText, statusFilter]);

  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => !user.is_blocked
  ).length;

  const blockedUsers = users.filter(
    (user) => user.is_blocked
  ).length;

  const blockUser = async (userId) => {
    const confirmed = window.confirm(
      "Are you sure you want to block this user?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingId(userId);

      const response = await API.patch(
        `/admin/users/block/${userId}`
      );

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === userId
            ? {
                ...user,
                is_blocked: true,
              }
            : user
        )
      );

      toast.success(
        response.data.message ||
          "User blocked successfully"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to block user"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const unblockUser = async (userId) => {
    const confirmed = window.confirm(
      "Are you sure you want to unblock this user?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingId(userId);

      const response = await API.patch(
        `/admin/users/unblock/${userId}`
      );

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === userId
            ? {
                ...user,
                is_blocked: false,
              }
            : user
        )
      );

      toast.success(
        response.data.message ||
          "User unblocked successfully"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to unblock user"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteUser = async (userId) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this user?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingId(userId);

      const response = await API.delete(
        `/admin/users/delete/${userId}`
      );

      setUsers((previousUsers) =>
        previousUsers.filter(
          (user) => user.id !== userId
        )
      );

      toast.success(
        response.data.message ||
          "User deleted successfully"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete user"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-users-loading">
        <div className="admin-users-loader" />

        <h2>Loading users...</h2>
      </div>
    );
  }

  return (
    <div className="admin-users-page">
      <main className="admin-users-main">
        <header className="admin-users-header">
          <button
            type="button"
            className="admin-back-button"
            onClick={() =>
              navigate("/admin/dashboard")
            }
            aria-label="Back to Dashboard"
            title="Back to Dashboard"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <p className="admin-users-label">
              USER MANAGEMENT
            </p>

            <h1>Manage Users</h1>

            <p>
              View, search, block, unblock and
              delete user accounts.
            </p>
          </div>
        </header>

        <section className="admin-users-summary">
          <div className="admin-users-summary-card">
            <UsersIcon size={24} />

            <div>
              <span>Total Users</span>
              <strong>{totalUsers}</strong>
            </div>
          </div>

          <div className="admin-users-summary-card active">
            <UserCheck size={24} />

            <div>
              <span>Active Users</span>
              <strong>{activeUsers}</strong>
            </div>
          </div>

          <div className="admin-users-summary-card blocked">
            <Ban size={24} />

            <div>
              <span>Blocked Users</span>
              <strong>{blockedUsers}</strong>
            </div>
          </div>
        </section>

        <section className="admin-users-card">
          <div className="admin-users-toolbar">
            <div className="admin-users-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search name, email or contact"
                value={searchText}
                onChange={(event) =>
                  setSearchText(
                    event.target.value
                  )
                }
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
            >
              <option value="all">
                All users
              </option>

              <option value="active">
                Active users
              </option>

              <option value="blocked">
                Blocked users
              </option>
            </select>
          </div>

          <div className="admin-users-result-count">
            {filteredUsers.length} user(s) found
          </div>

          {filteredUsers.length === 0 ? (
            <div className="admin-users-empty">
              <UsersIcon size={48} />

              <h3>No users found</h3>

              <p>
                No users match your current
                search or filter.
              </p>
            </div>
          ) : (
            <div className="admin-users-table-wrapper">
              <table className="admin-users-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Contact</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="admin-users-user">
                          {user.image ? (
                            <img
                              src={`http://localhost:8000/uploads/${user.image}`}
                              alt={
                                user.name ||
                                "User"
                              }
                            />
                          ) : (
                            <div className="admin-users-avatar">
                              {(user.name || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                          )}

                          <div>
                            <strong>
                              {user.name ||
                                "Unnamed User"}
                            </strong>

                            <span>
                              {user.email || "-"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        {user.contact ||
                          "Not provided"}
                      </td>

                      <td>
                        <span
                          className={
                            user.is_blocked
                              ? "admin-users-status blocked"
                              : "admin-users-status active"
                          }
                        >
                          {user.is_blocked
                            ? "Blocked"
                            : "Active"}
                        </span>
                      </td>

                      <td>
                        {user.created_at
                          ? new Date(
                              user.created_at
                            ).toLocaleDateString()
                          : "-"}
                      </td>

                      <td>
                        <div className="admin-users-actions">
                          {user.is_blocked ? (
                            <button
                              type="button"
                              className="admin-user-unblock"
                              disabled={
                                updatingId ===
                                user.id
                              }
                              onClick={() =>
                                unblockUser(
                                  user.id
                                )
                              }
                              title="Unblock user"
                            >
                              <CheckCircle
                                size={17}
                              />

                              {updatingId === user.id
                                ? "Updating..."
                                : "Unblock"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="admin-user-block"
                              disabled={
                                updatingId ===
                                user.id
                              }
                              onClick={() =>
                                blockUser(user.id)
                              }
                              title="Block user"
                            >
                              <Ban size={17} />

                              {updatingId === user.id
                                ? "Updating..."
                                : "Block"}
                            </button>
                          )}

                          <button
                            type="button"
                            className="admin-user-delete"
                            disabled={
                              updatingId === user.id
                            }
                            onClick={() =>
                              deleteUser(user.id)
                            }
                            title="Delete user"
                          >
                            <Trash2 size={17} />

                            {updatingId === user.id
                              ? "Please wait..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Users;