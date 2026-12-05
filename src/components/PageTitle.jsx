import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";

const TITLES = {
  "/dashboard": "Dashboard",
  "/content": "Content",
  "/texture-packs": "Texture Packs",
  "/mods": "Mods",
  "/schematics": "Schematics",
  "/script-editor": "World Tools",
  "/updates": "Updates",
  "/settings": "Settings",
  "/login": "Log in",
  "/register": "Register",
  "/forgot-password": "Forgot Password",
  "/reset-password": "Reset Password"
};

export default function PageTitle() {
  const location = useLocation();

  useEffect(() => {
    const suffix = TITLES[location.pathname];
    document.title = suffix ? `BloxdBase: ${suffix}` : "BloxdBase: Bloxd.io Tpacks, mods, and schematics!";
  }, [location.pathname]);

  return null;
}
