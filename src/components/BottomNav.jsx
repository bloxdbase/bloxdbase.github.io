import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Package, Code2, Bell, Settings as SettingsIcon } from "lucide-react";

const TABS = [
  { to: "/dashboard", label: "Home", icon: Home },
  { to: "/content", label: "Content", icon: Package },
  { to: "/script-editor", label: "World Tools", icon: Code2 },
  { to: "/updates", label: "Updates", icon: Bell },
  { to: "/settings", label: "Settings", icon: SettingsIcon }
];

export default function BottomNav() {
  const location = useLocation();
  const isActive = (to) => {
    if (to === "/dashboard") return ["/", "/dashboard"].includes(location.pathname);
    if (to === "/content")
      return ["/content", "/texture-packs", "/mods", "/schematics"].some((p) => location.pathname.startsWith(p));
    return location.pathname.startsWith(to);
  };

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur-xl pb-safe">
      <div className="flex items-stretch justify-around h-16">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = isActive(t.to);
          return (
            <Link
              key={t.to}
              to={t.to}
              className={`flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium no-select ${active ? "text-primary" : "text-muted-foreground"}`}
            >
              <Icon className="h-5 w-5" />
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
