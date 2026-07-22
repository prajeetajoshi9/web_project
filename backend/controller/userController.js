const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");

const {
  createUser,
  existingUser,
  getUserById,
  updateUserProfile,
  updateUserPassword,
  updateUserSettings,
  deleteUserById,
  savePasswordResetToken,
  getUserByResetToken,
  resetUserPassword,
} = require("../model/userModel");

const {
  createAdminNotifications,
} = require("../model/notificationModel");


const registerUser = async (req, res) => {
  try {
    const { name, email, contact, password } = req.body;

    if (!name || !email || !contact || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedContact = contact.trim();

    if (trimmedName.length < 3) {
      return res.status(400).json({
        message: "Name must be at least 3 characters",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    if (!/^\d{10}$/.test(trimmedContact)) {
      return res.status(400).json({
        message: "Contact number must be exactly 10 digits",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const oldUser = await existingUser(trimmedEmail);

    if (oldUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const image = req.file
      ? req.file.filename
      : null;

    const user = await createUser(
      trimmedName,
      trimmedEmail,
      trimmedContact,
      hashedPassword,
      image
    );

    try {
      await createAdminNotifications(
        "New User Registered",
        `${user.name} created a new BudgetBuddy account.`,
        "new_user"
      );
    } catch (notificationError) {
      console.error(
        "Failed to create admin notification:",
        notificationError.message
      );
    }

    return res.status(201).json({
      message: "Registration successful",
      user,
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await existingUser(
      email.trim().toLowerCase()
    );

    if (!user) {
      return res.status(404).json({
        message: "Email is not registered",
      });
    }

    if (user.is_blocked) {
      return res.status(403).json({
        message: "Your account has been blocked",
      });
    }

    const passwordMatched = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatched) {
      return res.status(401).json({
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    delete user.password;

    return res.status(200).json({
      message: "Login successful",
      user,
      token,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
};

const getMyProfile = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile fetched successfully",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Profile fetch failed",
      error: error.message,
    });
  }
};

const updateMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, contact } = req.body;

    if (!name || !contact) {
      return res.status(400).json({
        message: "Name and contact are required",
      });
    }

    const trimmedName = name.trim();
    const trimmedContact = contact.trim();

    if (trimmedName.length < 3) {
      return res.status(400).json({
        message: "Name must be at least 3 characters",
      });
    }

    if (!/^\d{10}$/.test(trimmedContact)) {
      return res.status(400).json({
        message: "Contact number must be exactly 10 digits",
      });
    }

    const image = req.file ? req.file.filename : null;

    const updatedUser = await updateUserProfile(
      userId,
      trimmedName,
      trimmedContact,
      image
    );

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Profile update failed",
      error: error.message,
    });
  }
};

const changeMyPassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        message: "All password fields are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message:
          "New password must be at least 6 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New passwords do not match",
      });
    }

    const user = await existingUser(req.user.email);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const currentPasswordMatched = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!currentPasswordMatched) {
      return res.status(401).json({
        message: "Current password is incorrect",
      });
    }

    const samePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (samePassword) {
      return res.status(400).json({
        message:
          "New password must be different from current password",
      });
    }

    const hashedPassword = await bcrypt.hash(
      newPassword,
      10
    );

    await updateUserPassword(userId, hashedPassword);

    return res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to change password",
      error: error.message,
    });
  }
};

const updateMySettings = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      currency,
      theme,
    } = req.body;


    const allowedCurrencies = [
      "NPR",
      "USD",
      "INR",
      "EUR",
    ];

    const allowedThemes = [
      "dark",
      "light",
    ];

    if ( !currency || !theme) {
      return res.status(400).json({
        message:
          "Currency, and theme are required",
      });
    }



    if (!allowedCurrencies.includes(currency)) {
      return res.status(400).json({
        message: "Invalid currency selected",
      });
    }

    if (!allowedThemes.includes(theme)) {
      return res.status(400).json({
        message: "Invalid theme selected",
      });
    }

    const user = await updateUserSettings(
      userId,
      currency,
      theme
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Settings updated successfully",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update settings",
      error: error.message,
    });
  }
};

const deleteMyAccount = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    try {
      await createAdminNotifications(
        "User Account Deleted",
        `${user.name} (${user.email}) deleted their BudgetBuddy account.`,
        "user_deleted"
      );
    } catch (notificationError) {
      console.error(
        "Failed to create deletion notification:",
        notificationError.message
      );
    }

    const deletedUser = await deleteUserById(
      req.user.id
    );

    if (!deletedUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message:
        "Your account has been deleted successfully",
      user: deletedUser,
    });
  } catch (error) {
    console.error(
      "Delete account controller error:",
      error
    );

    return res.status(500).json({
      message: "Account delete failed",
      error: error.message,
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await existingUser(normalizedEmail);

    if (!user) {
      return res.status(404).json({
        message: "No account was found with this email",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    const resetTokenExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await savePasswordResetToken(
      normalizedEmail,
      resetToken,
      resetTokenExpires
    );

    const resetLink =
      `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    await sendEmail({
      to: user.email,
      subject: "BudgetBuddy Password Reset",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
          <h2>Reset your BudgetBuddy password</h2>

          <p>Hello ${user.name},</p>

          <p>
            We received a request to reset your BudgetBuddy password.
          </p>

          <p>
            Click the button below to create a new password:
          </p>

          <p>
            <a
              href="${resetLink}"
              style="
                display: inline-block;
                padding: 12px 18px;
                background: #7c5cff;
                color: #ffffff;
                text-decoration: none;
                border-radius: 8px;
                font-weight: bold;
              "
            >
              Reset Password
            </a>
          </p>

          <p>
            This link will expire in 15 minutes.
          </p>

          <p>
            If you did not request this, you can ignore this email.
          </p>
        </div>
      `,
    });

    return res.status(200).json({
      message:
        "Password reset link has been sent to your email",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to send password reset link",
      error: error.message,
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword, confirmPassword } = req.body;

    if (!token) {
      return res.status(400).json({
        message: "Reset token is required",
      });
    }

    if (!newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "Both password fields are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message:
          "New password must be at least 6 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }

    const user = await getUserByResetToken(token);

    if (!user) {
      return res.status(400).json({
        message:
          "Password reset link is invalid or has expired",
      });
    }

    const samePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (samePassword) {
      return res.status(400).json({
        message:
          "New password must be different from your old password",
      });
    }

    const hashedPassword = await bcrypt.hash(
      newPassword,
      10
    );

    await resetUserPassword(
      user.id,
      hashedPassword
    );

    return res.status(200).json({
      message: "Password reset successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to reset password",
      error: error.message,
    });
  }
};
module.exports = {
  registerUser,
  loginUser,
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
  updateMySettings,
  deleteMyAccount,
  forgotPassword,
  resetPassword,
};
