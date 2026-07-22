import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Wallet,
  Phone,
  Eye,
  EyeOff,
  Camera,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../service/Api";
import "../styles/register.css";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const handleImageChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB");
      return;
    }

    setImage(selectedFile);
    setImagePreview(URL.createObjectURL(selectedFile));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
  
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedContact = contact.trim();
  
    if (
      !trimmedName ||
      !trimmedEmail ||
      !trimmedContact ||
      !password ||
      !confirmPassword
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }
  
    if (trimmedName.length < 3) {
      toast.error("Full name must be at least 3 characters.");
      return;
    }
    const nameRegex = /^[a-zA-Z\s]+$/;

if (!nameRegex.test(trimmedName))
   {
  toast.error("Full name can contain only letters and spaces.");
  return;
}
  
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
    if (!emailRegex.test(trimmedEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }
  
    if (!/^\d{10}$/.test(trimmedContact)) {
      toast.error("Contact number must be exactly 10 digits.");
      return;
    }
  
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
  
    if (password !== confirmPassword) {
      toast.error("Password and confirm password do not match.");
      return;
    }
  
    try {
      setLoading(true);
  
      const formData = new FormData();
  
      formData.append("name", trimmedName);
      formData.append("email", trimmedEmail);
      formData.append("contact", trimmedContact);
      formData.append("password", password);
  
      if (image) {
        formData.append("image", image);
      }
  
      const response = await API.post(
        "/users/register",
        formData
      );
  
      toast.success(
        response.data?.message || "Registration successful."
      );
  
      navigate("/login");
    } catch (error) {
      console.error("Registration error:", error);
  
      if (error.response?.status === 409) {
        toast.error(
          error.response?.data?.message ||
            "This email is already registered."
        );
      } else {
        toast.error(
          error.response?.data?.message ||
            "Registration failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-left">
        <div className="register-brand">
          <Wallet />
          <h2>BudgetBuddy</h2>
        </div>

        <h1>Create your finance account</h1>

        <p>
          Start tracking your income, expenses, budgets,
          charts and reports with a secure personal account.
        </p>
      </div>

      <div className="register-right">
        <form
          className="register-form"
          onSubmit={handleRegister}
        >
          <h2>Create Account</h2>

          <p className="form-subtitle">
            Fill in your details to get started
          </p>

          <div className="register-image-section">
            <div className="register-image-preview">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Profile preview"
                />
              ) : (
                <User size={42} />
              )}
            </div>

            <label
              htmlFor="register-image"
              className="register-image-button"
            >
              <Camera size={17} />
              Choose Profile Picture
            </label>

            <input
              id="register-image"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              hidden
            />
          </div>

          <label>Full Name</label>

          <div className="input-box">
            <User size={18} />

            <input
  type="text"
  placeholder="Enter your full name"
  value={name}
  autoComplete="name"
  onChange={(event) =>
    setName(event.target.value)
  }
/>
          </div>

          <label>Email Address</label>

          <div className="input-box">
            <Mail size={18} />

            <input
  type="email"
  placeholder="Enter your email"
  value={email}
  autoComplete="email"
  onChange={(event) =>
    setEmail(event.target.value)
  }
/>
          </div>

          <label>Contact Number</label>

          <div className="input-box">
            <Phone size={18} />

            <input
  type="tel"
  placeholder="Enter your contact number"
  value={contact}
  maxLength={10}
  inputMode="numeric"
  autoComplete="tel"
  onChange={(event) => {
    const numbersOnly = event.target.value.replace(
      /\D/g,
      ""
    );

    setContact(numbersOnly);
  }}
/>
          </div>

          <label>Password</label>

          <div className="input-box">
            <Lock size={18} />

            <input
  type={showPassword ? "text" : "password"}
  placeholder="Create password"
  value={password}
  autoComplete="new-password"
  onChange={(event) =>
    setPassword(event.target.value)
  }
/>

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword((previous) => !previous)
              }
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          <label>Confirm Password</label>

          <div className="input-box">
            <Lock size={18} />

            <input
  type={showConfirmPassword ? "text" : "password"}
  placeholder="Confirm password"
  value={confirmPassword}
  autoComplete="new-password"
  onChange={(event) =>
    setConfirmPassword(event.target.value)
  }
/>

            <button
              type="button"
              className="password-toggle"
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
            className="register-submit"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register"}
          </button>

          <p className="auth-switch">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;