import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Boxes, Package, Wrench, Boxes as Schematic, Code2, Settings as SettingsIcon,
  Bell, Menu, X, LogOut, User
} from "lucide-react";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: Boxes },
  { to: "/texture-packs", label: "Texture Packs", icon: Package },
  { to: "/mods", label: "Mods", icon: Wrench },
  { to: "/schematics", label: "Schematics", icon: Schematic },
  { to: "/script-editor", label: "World Tools", icon: Code2 },
  { to: "/updates", label: "Updates", icon: Bell },
  { to: "/settings", label: "Settings", icon: SettingsIcon }
];

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout(false);
    navigate("/login");
  };

  const isActive = (to) =>
    to === "/dashboard" ? ["/", "/dashboard"].includes(location.pathname) : location.pathname.startsWith(to);

  return (
    <header className="hidden md:block sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl pt-safe">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="https://media.base44.com/images/public/6a8733993f1dd8f5d2e70e74/995dd4883bdeb719c7e64fe39a367ae0_generated_image.png" alt="BloxdBase" className="h-10 w-auto object-contain" />
          </Link>

          {isAuthenticated ? (
            <>
              <nav className="hidden lg:flex items-center gap-1">
                {NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive(item.to)
                          ? "bg-primary/15 text-primary"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="hidden lg:flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm">
                  <div className="grid h-7 w-7 place-items-center rounded-full bg-primary/15 text-primary">
                    <User className="h-4 w-4" />
                  </div>
                  <span className="max-w-[140px] truncate text-muted-foreground">{user?.full_name || user?.email || "Player"}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
                  <LogOut className="h-4 w-4 mr-1.5" /> Log out
                </Button>
              </div>
            </>
          ) : (
            <div className="hidden lg:flex items-center gap-2">
              <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary">
                Log in
              </Link>
              <Button size="sm" onClick={() => navigate("/register")}>Get started free</Button>
            </div>
          )}

          <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border bg-background">
          <nav className="px-4 py-3 space-y-1">
            {isAuthenticated ? (
              <>
                {NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                        isActive(item.to) ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-secondary"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
                <Button variant="ghost" className="w-full justify-start mt-2" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" /> Log out
                </Button>
              </>
            ) : (
              <div className="space-y-2 pt-1">
                <Link to="/login" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary">Log in</Link>
                <Button className="w-full" onClick={() => { setOpen(false); navigate("/register"); }}>Get started free</Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
