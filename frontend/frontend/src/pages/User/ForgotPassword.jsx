import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  Send,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/forgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleForgotPassword = async (event) => {
    event.preventDefault();

    if (!email.trim()) {
      toast.error("Email address is required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post(
        "/users/forgotPassword",
        {
          email: email.trim().toLowerCase(),
        }
      );

      setEmailSent(true);

      toast.success(
        response.data.message ||
          "Password reset link has been sent to your email"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to send password reset link"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="forgot-password-card">
        <Link
          to="/login"
          className="forgot-password-back"
        >
          <ArrowLeft size={18} />
          Back to Login
        </Link>

        <div className="forgot-password-heading">
          <Mail size={32} />

          <div>
            <h1>Forgot Password?</h1>

            <p>
              Enter the email address registered with your
              BudgetBuddy account.
            </p>
          </div>
        </div>

        {emailSent ? (
          <div className="forgot-password-success">
            <Mail size={42} />

            <h2>Check your email</h2>

            <p>
              A password reset link was sent to:
            </p>

            <strong>{email}</strong>

            <small>
              The link expires in 15 minutes. Also check your
              Spam or Promotions folder.
            </small>

            <button
              type="button"
              onClick={() => setEmailSent(false)}
            >
              Send Again
            </button>
          </div>
        ) : (
          <form onSubmit={handleForgotPassword}>
            <label>Email Address</label>

            <div className="forgot-password-input">
              <Mail size={18} />

              <input
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
              />
            </div>

            <button
              type="submit"
              className="forgot-password-submit"
              disabled={loading}
            >
              <Send size={18} />

              {loading
                ? "Sending Reset Link..."
                : "Send Reset Link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ForgotPassword;