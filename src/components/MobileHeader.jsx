import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const LOGO = "https://media.base44.com/images/public/6a8733993f1dd8f5d2e70e74/abb33148e6de0147ec17cf42f2237a83_generated_image.png";

const TITLES = {
  "/dashboard": "Home",
  "/content": "Content",
  "/texture-packs": "Texture Packs",
  "/mods": "Mods",
  "/schematics": "Schematics",
  "/script-editor": "World Tools",
  "/updates": "Updates",
  "/settings": "Settings"
};

export default function MobileHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const ROOTS = ["/dashboard", "/", "/content", "/script-editor", "/updates", "/settings"];
  const isHome = ROOTS.includes(location.pathname);
  const title = TITLES[location.pathname] || "BloxdBase";

  return (
    <header className="md:hidden sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl pt-safe">
      <div className="flex h-14 items-center gap-2 px-3">
        {isHome ? (
          <img src={LOGO} alt="BloxdBase" className="h-7 w-7 rounded-lg object-contain" />
        ) : (
          <button
            onClick={() => navigate(-1)}
            className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground no-select"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}
        <span className="font-semibold text-base no-select truncate">
          {isHome && location.pathname === "/dashboard" ? (
            <>Bloxd<span className="text-primary">Base</span></>
          ) : (
            title
          )}
        </span>
      </div>
    </header>
  );
}
