import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Package, Wrench, Boxes, Code2, ArrowRight, TrendingUp, Download, Heart, Bell } from "lucide-react";
import GameCard from "@/components/GameCard";

const GAMES = [
  { title: "Bloxd.io", url: "https://bloxd.io", blurb: "Live multiplayer world" },
  { title: "Bloxd.io Staging", url: "https://staging.bloxd.io", blurb: "Test the latest build" }
];

const CATEGORIES = [
  { to: "/texture-packs", title: "Texture Packs", desc: "Reskins & visual styles", icon: Package, color: "from-amber-500/20 to-amber-500/5", accent: "text-amber-400" },
  { to: "/mods", title: "Mods", desc: "Gameplay modifications", icon: Wrench, color: "from-rose-500/20 to-rose-500/5", accent: "text-rose-400" },
  { to: "/schematics", title: "Schematics", desc: "Build templates & structures", icon: Boxes, color: "from-sky-500/20 to-sky-500/5", accent: "text-sky-400" },
  { to: "/script-editor", title: "World Tools", desc: "AI-assisted Bloxd.io scripts", icon: Code2, color: "from-emerald-500/20 to-emerald-500/5", accent: "text-emerald-400" }
];

export default function Home() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ packs: 0, mods: 0, schematics: 0, scripts: 0 });
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [packs, mods, schematics, scripts] = await Promise.all([
          base44.entities.ContentItem.filter({ category: "texture_pack" }, "-created_date", 1),
          base44.entities.ContentItem.filter({ category: "mod" }, "-created_date", 1),
          base44.entities.ContentItem.filter({ category: "schematic" }, "-created_date", 1),
          base44.entities.Script.list("-created_date", 4)
        ]);
        setStats({ packs: packs.length, mods: mods.length, schematics: schematics.length, scripts: scripts.length });
        setRecent(scripts);
      } catch {}
    })();
  }, []);

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-card to-card p-8 sm:p-12">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
            <TrendingUp className="h-3.5 w-3.5" /> The Bloxd.io creator hub
          </span>
          <h1 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight">
            Welcome back to BloxdBase.
          </h1>
          <p className="mt-3 text-lg text-muted-foreground max-w-2xl">
            Discover texture packs, mods and schematics, or build scripts with an AI assistant that thinks, searches, lints and runs Bloxd.io code.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/script-editor" className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              <Code2 className="h-4 w-4" /> Open World Tools
            </Link>
            <Link to="/texture-packs" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold hover:bg-secondary">
              Browse content <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Play Bloxd.io</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {GAMES.map((g) => (
            <GameCard key={g.title} game={g} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Categories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            return (
              <Link key={c.to} to={c.to} className={`group rounded-2xl border border-border bg-gradient-to-br ${c.color} p-5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all`}>
                <div className={`grid h-11 w-11 place-items-center rounded-xl bg-background/60 ${c.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{c.title}</h3>
                <p className="text-sm text-muted-foreground mt-0.5">{c.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
                  Explore <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Texture Packs", value: stats.packs, icon: Package },
          { label: "Mods", value: stats.mods, icon: Wrench },
          { label: "Schematics", value: stats.schematics, icon: Boxes },
          { label: "Scripts", value: stats.scripts, icon: Code2 }
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-2xl border border-border bg-card p-5">
              <Icon className="h-5 w-5 text-primary" />
              <div className="mt-3 text-2xl font-bold">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </div>
          );
        })}
      </section>

      {recent.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Recent scripts</h2>
            <Link to="/script-editor" className="text-sm text-primary hover:underline">Open editor</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recent.map((s) => (
              <Link key={s.id} to="/script-editor" className="rounded-xl border border-border bg-card p-4 hover:border-primary/40 transition-colors">
                <Code2 className="h-4 w-4 text-primary" />
                <h3 className="mt-2 font-medium truncate">{s.title}</h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2 font-mono">{s.code?.slice(0, 60)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <Link to="/updates" className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 hover:border-primary/40 transition-colors">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary"><Bell className="h-5 w-5" /></div>
            <div>
              <h3 className="font-semibold">Latest updates</h3>
              <p className="text-sm text-muted-foreground">See what's new in BloxdBase</p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground" />
        </Link>
      </section>
    </div>
  );
}
