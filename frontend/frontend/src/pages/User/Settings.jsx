import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Lock,
  Moon,
  Save,
  Settings as SettingsIcon,
  Sun,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/settings.css";

function Settings() {
  const navigate = useNavigate();

  const savedUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [currency, setCurrency] = useState(
    savedUser.currency || "NPR"
  );

  const [theme, setTheme] = useState(
    savedUser.theme || "dark"
  );

  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSaveSettings = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await API.put(
        "/users/updateSettings",
        {
          currency,
          theme,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedUser = response.data.user || {};

      const userToSave = {
        ...savedUser,
        ...updatedUser,
        currency,
        theme,
      };

      localStorage.setItem(
        "user",
        JSON.stringify(userToSave)
      );

      document.documentElement.setAttribute(
        "data-theme",
        theme
      );

      toast.success(
        response.data.message ||
          "Settings updated successfully"
      );
    } catch (error) {
      console.error("Settings error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to update settings"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your account? This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);

      const token = localStorage.getItem("token");

      const response = await API.delete(
        "/users/deleteMe",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(
        response.data.message ||
          "Your account has been deleted successfully"
      );

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      document.documentElement.setAttribute(
        "data-theme",
        "dark"
      );

      navigate("/login");
    } catch (error) {
      console.error("Delete account error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to delete account"
      );
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      theme
    );
  }, [theme]);
  const handleThemeChange = (selectedTheme) => {
    setTheme(selectedTheme);
  
    document.documentElement.setAttribute(
      "data-theme",
      selectedTheme
    );
  
    const currentUser = JSON.parse(
      localStorage.getItem("user") || "{}"
    );
  
    localStorage.setItem(
      "user",
      JSON.stringify({
        ...currentUser,
        theme: selectedTheme,
      })
    );
  };

  return (
    <div className="settings-page">
      <header className="settings-header">
        <Link
          to="/dashboard"
          className="settings-back"
        >
          <ArrowLeft size={18} />
        </Link>

        <h1>Settings</h1>

        <p>
          Manage your currency, appearance and account
          security.
        </p>
      </header>

      <section className="settings-layout">
  <div className="settings-main-column">
    <div className="settings-card">
      <div className="settings-card-heading">
        <div className="settings-heading-icon">
          <SettingsIcon size={22} />
        </div>

        <div>
          <h2>General Preferences</h2>

          <p>
            Customize how BudgetBuddy displays your
            financial information.
          </p>
        </div>
      </div>

      <div className="settings-field">
        <label htmlFor="currency">
          <Wallet size={17} />
          Currency
        </label>

        <select
          id="currency"
          value={currency}
          onChange={(event) =>
            setCurrency(event.target.value)
          }
        >
          <option value="NPR">
            Nepali Rupee (NPR)
          </option>

          <option value="USD">
            US Dollar (USD)
          </option>

          <option value="INR">
            Indian Rupee (INR)
          </option>

          <option value="EUR">
            Euro (EUR)
          </option>
        </select>

        <small className="settings-help">
          Changing the currency changes the displayed
          symbol only. Existing amounts are not converted.
        </small>
      </div>

      <div className="settings-field">
        <label>
          {theme === "dark" ? (
            <Moon size={17} />
          ) : (
            <Sun size={17} />
          )}
          Appearance
        </label>

        <div className="theme-options">
          <button
            type="button"
            className={
              theme === "dark"
                ? "theme-option active"
                : "theme-option"
            }
            onClick={() =>
              handleThemeChange("dark")
            }
          >
            <div className="theme-option-icon">
              <Moon size={21} />
            </div>

            <span>
              <strong>Dark Mode</strong>

              <small>
                Dark background with reduced brightness
              </small>
            </span>
          </button>

          <button
            type="button"
            className={
              theme === "light"
                ? "theme-option active"
                : "theme-option"
            }
            onClick={() =>
              handleThemeChange("light")
            }
          >
            <div className="theme-option-icon">
              <Sun size={21} />
            </div>

            <span>
              <strong>Light Mode</strong>

              <small>
                Bright background with clear contrast
              </small>
            </span>
          </button>
        </div>
      </div>

      <button
        type="button"
        className="settings-save-button"
        onClick={handleSaveSettings}
        disabled={loading}
      >
        <Save size={18} />

        {loading
          ? "Saving..."
          : "Save Settings"}
      </button>
    </div>
  </div>

  <aside className="settings-side-column">
    <div className="settings-card security-card">
      <div className="settings-card-heading">
        <div className="settings-heading-icon security-icon">
          <Lock size={22} />
        </div>

        <div>
          <h2>Account Security</h2>

          <p>
            Manage your password and account access.
          </p>
        </div>
      </div>

      <Link
        to="/change-password"
        className="security-action change-password-action"
      >
        <div>
          <Lock size={20} />
        </div>

        <span>
          <strong>Change Password</strong>

          <small>
            Update your account password securely
          </small>
        </span>
      </Link>

      <button
        type="button"
        className="security-action delete-account-action"
        onClick={handleDeleteAccount}
        disabled={deleting}
      >
        <div>
          <Trash2 size={20} />
        </div>

        <span>
          <strong>
            {deleting
              ? "Deleting Account..."
              : "Delete My Account"}
          </strong>

          <small>
            Permanently remove your BudgetBuddy account
          </small>
        </span>
      </button>
    </div>

    <div className="settings-account-card">
      <div className="settings-account-avatar">
        {(savedUser.name || "U")
          .charAt(0)
          .toUpperCase()}
      </div>

      <div>
        <span>Signed in as</span>

        <strong>
          {savedUser.name || "User"}
        </strong>

        <p>
          {savedUser.email || "No email available"}
        </p>
      </div>
    </div>

    <div className="settings-tip-card">
      <span>Settings reminder</span>

      <p>
        Save your settings after changing the currency.
        Appearance changes are shown immediately.
      </p>
    </div>
  </aside>
</section>
    </div>
  );
}

export default Settings;