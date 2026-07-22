const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const { verifyToken } = require("../middleware/verifyToken");

const {
  registerUser,
  loginUser,
  getMyProfile,
  updateMyProfile,
  updateMySettings,
  changeMyPassword,
  deleteMyAccount,
  forgotPassword,
  resetPassword,
} = require("../controller/userController");

router.post(
  "/register",
  upload.single("image"),
  registerUser
);

router.post("/login", loginUser);

router.post(
  "/forgotPassword",
  forgotPassword
);

router.put(
  "/resetPassword/:token",
  resetPassword
);

router.get(
  "/profile",
  verifyToken,
  getMyProfile
);

router.put(
  "/updateProfile",
  verifyToken,
  upload.single("image"),
  updateMyProfile
);

router.put(
  "/updateSettings",
  verifyToken,
  updateMySettings
);

router.put(
  "/changePassword",
  verifyToken,
  changeMyPassword
);

router.delete(
  "/deleteMe",
  verifyToken,
  deleteMyAccount
);

module.exports = router;