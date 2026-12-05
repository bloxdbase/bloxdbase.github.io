import React from "react";
import { Link } from "react-router-dom";
import { Package, Wrench, Boxes } from "lucide-react";

const CATS = [
  { to: "/texture-packs", title: "Texture Packs", desc: "Reskins and visual styles for your worlds.", icon: Package },
  { to: "/mods", title: "Mods", desc: "Copy-paste script snippets to extend gameplay.", icon: Wrench },
  { to: "/schematics", title: "Schematics", desc: "3D structures you can drop into a lobby.", icon: Boxes }
];

export default function Content() {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Content</h1>
      <p className="text-muted-foreground mt-1">Browse community-created Bloxd.io resources.</p>
      <div className="grid gap-4 mt-6">
        {CATS.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.to}
              to={c.to}
              className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary shrink-0">
                <Icon className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h2 className="font-semibold text-lg group-hover:text-primary transition-colors">{c.title}</h2>
                <p className="text-sm text-muted-foreground">{c.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
