import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Wallet,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../service/Api";
import "../styles/login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] =
    useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      toast.error(
        "Please enter your email and password."
      );
      return;
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      toast.error(
        "Please enter a valid email address."
      );
      return;
    }

    if (password.length < 6) {
      toast.error(
        "Password must be at least 6 characters."
      );
      return;
    }

    try {
      setLoading(true);

      const res = await API.post("/users/login", {
        email: trimmedEmail,
        password,
      });

      localStorage.setItem(
        "token",
        res.data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(res.data.user)
      );

      const savedTheme =
        res.data.user?.theme === "light"
          ? "light"
          : "dark";

      document.documentElement.setAttribute(
        "data-theme",
        savedTheme
      );

      toast.success(
        res.data.message || "Login successful."
      );

      if (res.data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);

      if (!error.response) {
        toast.error(
          "Cannot connect to the server. Please try again."
        );
        return;
      }

      if (error.response.status === 404) {
        toast.error(
          error.response.data?.message ||
            "Email is not registered."
        );
      } else if (error.response.status === 401) {
        toast.error(
          error.response.data?.message ||
            "Incorrect password."
        );
      } else if (error.response.status === 403) {
        toast.error(
          error.response.data?.message ||
            "Your account has been blocked."
        );
      } else {
        toast.error(
          error.response.data?.message ||
            "Login failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <Wallet />
          <h2>BudgetBuddy</h2>
        </div>

        <h1>Welcome back</h1>

        <p>
          Login to manage your income, expenses,
          budgets, reports and financial dashboard.
        </p>

        <div className="login-info-card">
          <h3>Track smarter. Save better.</h3>

          <p>
            Your complete finance tracker in one
            secure place.
          </p>
        </div>
      </div>

      <div className="login-right">
        <form
          className="login-form"
          onSubmit={handleLogin}
        >
          <h2>Sign in</h2>

          <p className="form-subtitle">
            Enter your account details below
          </p>

          <label>Email Address</label>

          <div className="input-box">
            <Mail size={18} />

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              autoComplete="email"
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />
          </div>

          <label>Password</label>

          <div className="input-box">
            <Lock size={18} />

            <input
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              placeholder="Enter your password"
              value={password}
              autoComplete="current-password"
              onChange={(e) =>
                setPassword(e.target.value)
              }
            />

            <button
              type="button"
              className="password-toggle"
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
              onClick={() =>
                setShowPassword(
                  (previous) => !previous
                )
              }
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          <div className="form-options">
            <label>
              <input type="checkbox" />
              Remember me
            </label>

            <Link to="/forgot-password">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">
              Create account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;