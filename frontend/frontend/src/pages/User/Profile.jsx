import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  Save,
  User,
} from "lucide-react";
import { toast } from "react-toastify";

import API from "../../service/Api";
import "../../styles/profile.css";

function Profile() {
  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState("");

  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await API.get(
          "/users/profile",
          getAuthConfig()
        );

        const profile = response.data.user || {};

        setUser(profile);
        setName(profile.name || "");
        setContact(profile.contact || "");

        if (profile.image) {
          setPreview(
            `http://localhost:8000/uploads/${profile.image}`
          );
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to load profile"
        );
      } finally {
        setPageLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleImageChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB");
      return;
    }

    setSelectedImage(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleUpdateProfile = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Full name is required");
      return;
    }

    if (name.trim().length < 3) {
      toast.error("Name must be at least 3 characters");
      return;
    }

    if (!/^\d{10}$/.test(contact.trim())) {
      toast.error(
        "Contact number must be exactly 10 digits"
      );
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("name", name.trim());
      formData.append("contact", contact.trim());

      if (selectedImage) {
        formData.append("image", selectedImage);
      }

      const token = localStorage.getItem("token");

      const response = await API.put(
        "/users/updateProfile",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedUser = response.data.user || {};

      setUser(updatedUser);
      setName(updatedUser.name || "");
      setContact(updatedUser.contact || "");
      setSelectedImage(null);

      if (updatedUser.image) {
        setPreview(
          `http://localhost:8000/uploads/${updatedUser.image}`
        );
      }

      const savedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...savedUser,
          ...updatedUser,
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
      setSaving(false);
    }
  };



  if (pageLoading) {
    return (
      <div className="profile-loading">
        <h2>Loading profile...</h2>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <header className="profile-header">
        <Link
          to="/dashboard"
          className="profile-back"
        >
          <ArrowLeft size={18} />
         
        </Link>

        <h1>My Profile</h1>

        <p>
          Manage your personal information and profile picture.
        </p>
      </header>

      <section className="profile-layout">
        <div className="profile-picture-card">
          <div className="profile-avatar">
            {preview ? (
              <img
                src={preview}
                alt={name || "Profile"}
              />
            ) : (
              <User size={58} />
            )}
          </div>

          <h2>{name || "User"}</h2>
          <p>{user?.email || ""}</p>

          <label
            htmlFor="profile-image"
            className="profile-photo-button"
          >
            <Camera size={18} />
            Change Photo
          </label>

          <input
            id="profile-image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            hidden
          />

          {selectedImage && (
            <small>
              New image selected. Click Save Changes to upload it.
            </small>
          )}
        </div>

        <form
          className="profile-form-card"
          onSubmit={handleUpdateProfile}
        >
          <div className="profile-card-heading">
            <User size={21} />

            <div>
              <h2>Personal Information</h2>
              <p>Update your name and contact number.</p>
            </div>
          </div>

          <label>Full Name *</label>

          <input
            type="text"
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
          />

          <label>Email Address</label>

          <input
            type="email"
            value={user?.email || ""}
            readOnly
          />

          <label>Contact Number *</label>

          <input
  type="tel"
  value={contact}
  maxLength={10}
  inputMode="numeric"
  autoComplete="tel"
  onChange={(event) => {
    const numbersOnly =
      event.target.value.replace(/\D/g, "");

    setContact(numbersOnly);
  }}
/>

          <label>Role</label>

          <input
            type="text"
            value={user?.role || ""}
            readOnly
          />

          <label>Currency</label>

          <input
            type="text"
            value={user?.currency || ""}
            readOnly
          />

          <label>Member Since</label>

          <input
            type="text"
            value={
              user?.created_at
                ? new Date(
                    user.created_at
                  ).toLocaleDateString()
                : ""
            }
            readOnly
          />

          <button
            type="submit"
            className="profile-save-button"
            disabled={saving}
          >
            <Save size={18} />

            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>

    
      </section>
    </div>
  );
}

export default Profile;