import { useState } from "react";
import { Navigate } from "react-router-dom";

import Landing from "../pages/Landing";
import SplashScreen from "./SplashScreen";

function getSavedUser() {
  try {
    return JSON.parse(
      localStorage.getItem("user") || "{}"
    );
  } catch {
    return {};
  }
}

function HomeRedirect() {
  const token = localStorage.getItem("token");
  const savedUser = getSavedUser();

  const isLoggedIn = Boolean(
    token && savedUser.id
  );

  const [showSplash, setShowSplash] =
    useState(isLoggedIn);

  if (!isLoggedIn) {
    return <Landing />;
  }

  if (showSplash) {
    return (
      <SplashScreen
        onComplete={() => setShowSplash(false)}
      />
    );
  }

  if (savedUser.role === "admin") {
    return (
      <Navigate
        to="/admin/dashboard"
        replace
      />
    );
  }

  return (
    <Navigate
      to="/dashboard"
      replace
    />
  );
}

export default HomeRedirect;