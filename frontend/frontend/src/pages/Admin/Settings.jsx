import {
    useEffect,
    useState,
  } from "react";
  import { useNavigate } from "react-router-dom";
  import {
    ArrowLeft,
    Camera,
    KeyRound,
    Save,
    Settings as SettingsIcon,
    ShieldCheck,
    User,
  } from "lucide-react";
  import { toast } from "react-toastify";
  
  import API from "../../service/Api";
  import "../../styles/adminSettings.css";
  
  function AdminSettings() {
    const navigate = useNavigate();
  
    const [admin, setAdmin] = useState({
      id: "",
      name: "",
      email: "",
      contact: "",
      image: "",
      role: "admin",
      currency: "NPR",
      theme: "dark",
      created_at: "",
    });
  
    const [profileForm, setProfileForm] =
      useState({
        name: "",
        contact: "",
      });
  
    const [passwordForm, setPasswordForm] =
      useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
  
    const [settingsForm, setSettingsForm] =
      useState({
        currency: "NPR",
        theme: "dark",
      });
  
    const [selectedImage, setSelectedImage] =
      useState(null);
  
    const [previewImage, setPreviewImage] =
      useState("");
  
    const [loading, setLoading] =
      useState(true);
  
    const [savingProfile, setSavingProfile] =
      useState(false);
  
    const [savingPassword, setSavingPassword] =
      useState(false);
  
    const [savingSettings, setSavingSettings] =
      useState(false);
  
    useEffect(() => {
      let cancelled = false;
  
      const loadAdminProfile = async () => {
        try {
          const response = await API.get(
            "/admin/profile"
          );
  
          if (cancelled) {
            return;
          }
  
          const adminData =
            response.data.admin || {};

            document.documentElement.setAttribute(
                "data-theme",
                adminData.theme || "dark"
              );
  
          setAdmin(adminData);
  
          setProfileForm({
            name: adminData.name || "",
            contact: adminData.contact || "",
          });
  
          setSettingsForm({
            currency:
              adminData.currency || "NPR",
            theme:
              adminData.theme || "dark",
          });
  
          setPreviewImage(
            adminData.image
              ? `http://localhost:8000/uploads/${adminData.image}`
              : ""
          );
        } catch (error) {
          if (cancelled) {
            return;
          }
  
          toast.error(
            error.response?.data?.message ||
              "Failed to load admin settings"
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
  
      loadAdminProfile();
  
      return () => {
        cancelled = true;
      };
    }, [navigate]);
  
    useEffect(() => {
      return () => {
        if (
          previewImage &&
          previewImage.startsWith("blob:")
        ) {
          URL.revokeObjectURL(
            previewImage
          );
        }
      };
    }, [previewImage]);
  
    const handleImageChange = (event) => {
      const file =
        event.target.files?.[0];
  
      if (!file) {
        return;
      }
  
      if (!file.type.startsWith("image/")) {
        toast.error(
          "Please select an image file"
        );
        return;
      }
  
      if (file.size > 5 * 1024 * 1024) {
        toast.error(
          "Image must be smaller than 5 MB"
        );
        return;
      }
  
      setSelectedImage(file);
  
      setPreviewImage(
        URL.createObjectURL(file)
      );
    };
  
    const handleProfileSubmit = async (
      event
    ) => {
      event.preventDefault();
  
      if (
        !profileForm.name.trim() ||
        !profileForm.contact.trim()
      ) {
        toast.error(
          "Name and contact are required"
        );
        return;
      }
  
      try {
        setSavingProfile(true);
  
        const formData = new FormData();
  
        formData.append(
          "name",
          profileForm.name.trim()
        );
  
        formData.append(
          "contact",
          profileForm.contact.trim()
        );
  
        if (selectedImage) {
          formData.append(
            "image",
            selectedImage
          );
        }
  
        const response = await API.put(
          "/admin/profile",
          formData
        );
  
        const updatedAdmin =
          response.data.admin;
  
        setAdmin(updatedAdmin);
  
        setProfileForm({
          name: updatedAdmin.name || "",
          contact:
            updatedAdmin.contact || "",
        });
  
        setSelectedImage(null);
  
        setPreviewImage(
          updatedAdmin.image
            ? `http://localhost:8000/uploads/${updatedAdmin.image}`
            : ""
        );
  
        const savedUser = JSON.parse(
          localStorage.getItem("user") ||
            "{}"
        );
  
        localStorage.setItem(
          "user",
          JSON.stringify({
            ...savedUser,
            ...updatedAdmin,
          })
        );
  
        toast.success(
          response.data.message ||
            "Profile updated successfully"
        );
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to update profile"
        );
      } finally {
        setSavingProfile(false);
      }
    };
  
    const handlePasswordSubmit = async (
      event
    ) => {
      event.preventDefault();
  
      if (
        !passwordForm.currentPassword ||
        !passwordForm.newPassword ||
        !passwordForm.confirmPassword
      ) {
        toast.error(
          "All password fields are required"
        );
        return;
      }
  
      if (
        passwordForm.newPassword !==
        passwordForm.confirmPassword
      ) {
        toast.error(
          "New passwords do not match"
        );
        return;
      }
  
      try {
        setSavingPassword(true);
  
        const response = await API.put(
          "/admin/change-password",
          passwordForm
        );
  
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
  
        toast.success(
          response.data.message ||
            "Password changed successfully"
        );
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to change password"
        );
      } finally {
        setSavingPassword(false);
      }
    };
  
    const handleSettingsSubmit = async (
      event
    ) => {
      event.preventDefault();
  
      try {
        setSavingSettings(true);
  
        const response = await API.put(
          "/admin/settings",
          settingsForm
        );
  
        const updatedAdmin =
          response.data.admin;
  
        setAdmin(updatedAdmin);
  
        setSettingsForm({
          currency:
            updatedAdmin.currency || "NPR",
          theme:
            updatedAdmin.theme || "dark",
        });
  
        const savedUser = JSON.parse(
          localStorage.getItem("user") ||
            "{}"
        );
  
        localStorage.setItem(
          "user",
          JSON.stringify({
            ...savedUser,
            ...updatedAdmin,
          })
        );
  
        document.documentElement.setAttribute(
          "data-theme",
          updatedAdmin.theme || "dark"
        );
  
        toast.success(
          response.data.message ||
            "Settings updated successfully"
        );
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to update settings"
        );
      } finally {
        setSavingSettings(false);
      }
    };

  
    if (loading) {
      return (
        <div className="admin-settings-loading">
          <div className="admin-settings-loader" />
  
          <h2>Loading admin settings...</h2>
        </div>
      );
    }
  
    return (
      <div className="admin-settings-layout">
        
  
        <main className="admin-settings-main">
        <header className="admin-settings-header">
  <button
    type="button"
    className="admin-settings-back"
    onClick={() => navigate("/admin/dashboard")}
  >
    <ArrowLeft size={18} />
  </button>

  <div>
    <p className="admin-settings-label">
      ADMIN ACCOUNT
    </p>

    <h1>Settings</h1>

    <p>
      Manage your profile, password and
      application preferences.
    </p>
  </div>
</header>
  
          <section className="admin-settings-grid">
            <form
              className="admin-settings-card admin-profile-settings"
              onSubmit={handleProfileSubmit}
            >
              <div className="admin-settings-card-heading">
                <User size={21} />
  
                <div>
                  <h2>Admin Profile</h2>
                  <p>
                    Update your profile information
                    and picture.
                  </p>
                </div>
              </div>
  
              <div className="admin-settings-image-section">
                <div className="admin-settings-avatar">
                  {previewImage ? (
                    <img
                      src={previewImage}
                      alt={admin.name}
                    />
                  ) : (
                    <span>
                      {(admin.name || "A")
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  )}
                </div>
  
                <label className="admin-settings-image-button">
                  <Camera size={17} />
                  Change Photo
  
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                  />
                </label>
              </div>
  
              <div className="admin-settings-field">
                <label htmlFor="admin-name">
                  Name
                </label>
  
                <input
  id="admin-name"
  type="text"
  required
  value={profileForm.name}
                  onChange={(event) =>
                    setProfileForm(
                      (previous) => ({
                        ...previous,
                        name:
                          event.target.value,
                      })
                    )
                  }
                />
              </div>
  
              <div className="admin-settings-field">
                <label htmlFor="admin-email">
                  Email
                </label>
  
                <input
                  id="admin-email"
                  type="email"
                  value={admin.email || ""}
                  disabled
                />
              </div>
  
              <div className="admin-settings-field">
                <label htmlFor="admin-contact">
                  Contact
                </label>
  
                <input
  id="admin-contact"
  type="text"
  required
  value={profileForm.contact}
                  onChange={(event) =>
                    setProfileForm(
                      (previous) => ({
                        ...previous,
                        contact:
                          event.target.value,
                      })
                    )
                  }
                />
              </div>
  
              <button
                type="submit"
                className="admin-settings-save"
                disabled={savingProfile}
              >
                <Save size={18} />
  
                {savingProfile
                  ? "Saving..."
                  : "Save Profile"}
              </button>
            </form>
  
            <form
              className="admin-settings-card"
              onSubmit={handlePasswordSubmit}
            >
              <div className="admin-settings-card-heading">
                <KeyRound size={21} />
  
                <div>
                  <h2>Change Password</h2>
                  <p>
                    Use a secure password for your
                    administrator account.
                  </p>
                </div>
              </div>
  
              <div className="admin-settings-field">
                <label htmlFor="current-password">
                  Current Password
                </label>
  
                <input
                  id="current-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={
                    passwordForm.currentPassword
                  }
                  onChange={(event) =>
                    setPasswordForm(
                      (previous) => ({
                        ...previous,
                        currentPassword:
                          event.target.value,
                      })
                    )
                  }
                />
              </div>
  
              <div className="admin-settings-field">
                <label htmlFor="new-password">
                  New Password
                </label>
  
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={
                    passwordForm.newPassword
                  }
                  onChange={(event) =>
                    setPasswordForm(
                      (previous) => ({
                        ...previous,
                        newPassword:
                          event.target.value,
                      })
                    )
                  }
                />
              </div>
  
              <div className="admin-settings-field">
                <label htmlFor="confirm-password">
                  Confirm New Password
                </label>
  
                <input
  id="confirm-password"
  type="password"
  required
  minLength={6}
                  autoComplete="new-password"
                  value={
                    passwordForm.confirmPassword
                  }
                  onChange={(event) =>
                    setPasswordForm(
                      (previous) => ({
                        ...previous,
                        confirmPassword:
                          event.target.value,
                      })
                    )
                  }
                />
              </div>
  
              <button
                type="submit"
                className="admin-settings-save"
                disabled={savingPassword}
              >
                <KeyRound size={18} />
  
                {savingPassword
                  ? "Updating..."
                  : "Update Password"}
              </button>
            </form>
  
            <form
              className="admin-settings-card admin-preferences-card"
              onSubmit={handleSettingsSubmit}
            >
              <div className="admin-settings-card-heading">
                <SettingsIcon size={21} />
  
                <div>
                  <h2>Preferences</h2>
                  <p>
                    Control currency and
                    appearance.
                  </p>
                </div>
              </div>

  
              <div className="admin-settings-field">
                <label htmlFor="admin-currency">
                  Currency
                </label>
  
                <select
                  id="admin-currency"
                  value={
                    settingsForm.currency
                  }
                  onChange={(event) =>
                    setSettingsForm(
                      (previous) => ({
                        ...previous,
                        currency:
                          event.target.value,
                      })
                    )
                  }
                >
                  <option value="NPR">
                    NPR — Nepalese Rupee
                  </option>
  
                  <option value="USD">
                    USD — US Dollar
                  </option>
  
                  <option value="INR">
                    INR — Indian Rupee
                  </option>
  
                  <option value="EUR">
                    EUR — Euro
                  </option>
                </select>
              </div>
  
              <div className="admin-settings-field">
                <label htmlFor="admin-theme">
                  Theme
                </label>
  
                <select
                  id="admin-theme"
                  value={settingsForm.theme}
                  onChange={(event) =>
                    setSettingsForm(
                      (previous) => ({
                        ...previous,
                        theme:
                          event.target.value,
                      })
                    )
                  }
                >
                  <option value="dark">
                    Dark Mode
                  </option>
  
                  <option value="light">
                    Light Mode
                  </option>
                </select>
              </div>
  
              <button
                type="submit"
                className="admin-settings-save"
                disabled={savingSettings}
              >
                <Save size={18} />
  
                {savingSettings
                  ? "Saving..."
                  : "Save Preferences"}
              </button>
            </form>
  
            <section className="admin-settings-card admin-account-card">
              <div className="admin-settings-card-heading">
                <ShieldCheck size={21} />
  
                <div>
                  <h2>Account Information</h2>
                  <p>
                    Administrator account details.
                  </p>
                </div>
              </div>
  
              <div className="admin-account-row">
                <span>Role</span>
                <strong>
                  {admin.role || "admin"}
                </strong>
              </div>
  
              <div className="admin-account-row">
                <span>Joined</span>
                <strong>
                  {admin.created_at
                    ? new Date(
                        admin.created_at
                      ).toLocaleDateString()
                    : "-"}
                </strong>
              </div>
  
              <div className="admin-account-row">
                <span>Current Currency</span>
                <strong>
                  {admin.currency || "NPR"}
                </strong>
              </div>
  
              <div className="admin-account-row">
                <span>Current Theme</span>
                <strong>
                  {admin.theme || "dark"}
                </strong>
              </div>
            </section>
          </section>
        </main>
      </div>
    );
  }
  
  export default AdminSettings;