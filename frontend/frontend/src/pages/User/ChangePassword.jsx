import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Save,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/changePassword.css";

function ChangePassword() {
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (event) => {
    event.preventDefault();

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      toast.error("Please fill in all password fields");
      return;
    }

    if (newPassword.length < 6) {
      toast.error(
        "New password must be at least 6 characters"
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error(
        "New password must be different from current password"
      );
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await API.put(
        "/users/changePassword",
        {
          currentPassword,
          newPassword,
          confirmPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(
        response.data.message ||
          "Password changed successfully"
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      navigate("/settings");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to change password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-page">
      <header className="change-password-header">
        <Link
          to="/settings"
          className="change-password-back"
        >
          <ArrowLeft size={18} />
          Settings
        </Link>

        <h1>Change Password</h1>

        <p>
          Update your account password to keep your
          BudgetBuddy account secure.
        </p>
      </header>

      <form
        className="change-password-card"
        onSubmit={handleChangePassword}
      >
        <div className="change-password-heading">
          <Lock size={23} />

          <div>
            <h2>Account Security</h2>
            <p>
              Enter your current password and create a new
              password.
            </p>
          </div>
        </div>

        <label>Current Password *</label>

        <div className="change-password-input">
          <Lock size={18} />

          <input
            type={
              showCurrentPassword ? "text" : "password"
            }
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(event) =>
              setCurrentPassword(event.target.value)
            }
          />

          <button
            type="button"
            onClick={() =>
              setShowCurrentPassword((previous) => !previous)
            }
          >
            {showCurrentPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        </div>

        <label>New Password *</label>

        <div className="change-password-input">
          <Lock size={18} />

          <input
            type={showNewPassword ? "text" : "password"}
            placeholder="Enter new password"
            value={newPassword}
            onChange={(event) =>
              setNewPassword(event.target.value)
            }
          />

          <button
            type="button"
            onClick={() =>
              setShowNewPassword((previous) => !previous)
            }
          >
            {showNewPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        </div>

        <small>
          Password must contain at least 6 characters.
        </small>

        <label>Confirm New Password *</label>

        <div className="change-password-input">
          <Lock size={18} />

          <input
            type={
              showConfirmPassword ? "text" : "password"
            }
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(event) =>
              setConfirmPassword(event.target.value)
            }
          />

          <button
            type="button"
            onClick={() =>
              setShowConfirmPassword((previous) => !previous)
            }
          >
            {showConfirmPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        </div>

        <button
          type="submit"
          className="change-password-save"
          disabled={loading}
        >
          <Save size={18} />

          {loading
            ? "Changing Password..."
            : "Change Password"}
        </button>
      </form>
    </div>
  );
}

export default ChangePassword;