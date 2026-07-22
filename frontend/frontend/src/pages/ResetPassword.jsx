import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../service/Api";
import "../styles/resetPassword.css";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const handleResetPassword = async (event) => {
    event.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in both password fields");
      return;
    }

    if (newPassword.length < 6) {
      toast.error(
        "Password must be at least 6 characters"
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const response = await API.put(
        `/users/resetPassword/${token}`,
        {
          newPassword,
          confirmPassword,
        }
      );

      toast.success(
        response.data.message ||
          "Password reset successfully"
      );

      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to reset password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-password-page">
      <div className="reset-password-card">
        <Link
          to="/login"
          className="reset-password-back"
        >
          <ArrowLeft size={18} />
          Back to Login
        </Link>

        <div className="reset-password-heading">
          <Lock size={30} />

          <div>
            <h1>Reset Password</h1>

            <p>
              Enter and confirm your new password.
            </p>
          </div>
        </div>

        <form onSubmit={handleResetPassword}>
          <label>New Password</label>

          <div className="reset-password-input">
            <Lock size={18} />

            <input
              type={
                showNewPassword ? "text" : "password"
              }
              placeholder="Enter new password"
              value={newPassword}
              onChange={(event) =>
                setNewPassword(event.target.value)
              }
            />

            <button
              type="button"
              onClick={() =>
                setShowNewPassword(
                  (previous) => !previous
                )
              }
            >
              {showNewPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          <label>Confirm Password</label>

          <div className="reset-password-input">
            <Lock size={18} />

            <input
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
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
                setShowConfirmPassword(
                  (previous) => !previous
                )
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
            className="reset-password-submit"
            disabled={loading}
          >
            {loading
              ? "Resetting Password..."
              : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;