import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import FeaturedCard from "@/components/FeaturedCard";
import DiscordIcon from "@/components/DiscordIcon";
import { Button } from "@/components/ui/button";
import { Loader2, Package, Wrench, Boxes, Code2, ArrowRight, Sparkles, Star, Terminal, MessageCircle } from "lucide-react";

const CATEGORIES = [
  { to: "/texture-packs", title: "Texture Packs", desc: "Reskins & visual styles", icon: Package, color: "from-amber-500/20 to-amber-500/5", accent: "text-amber-400" },
  { to: "/mods", title: "Mods", desc: "Gameplay modifications", icon: Wrench, color: "from-rose-500/20 to-rose-500/5", accent: "text-rose-400" },
  { to: "/schematics", title: "Schematics", desc: "Build templates & structures", icon: Boxes, color: "from-sky-500/20 to-sky-500/5", accent: "text-sky-400" },
  { to: "/script-editor", title: "World Tools", desc: "AI-assisted Bloxd.io scripts", icon: Code2, color: "from-emerald-500/20 to-emerald-500/5", accent: "text-emerald-400" }
];

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [scripts, setScripts] = useState([]);
  const [loading, setLoading] = useState(true);

  const ctaPrimary = isAuthenticated ? "/dashboard" : "/register";
  const ctaAccess = isAuthenticated ? "/dashboard" : "/register";

  useEffect(() => {
    (async () => {
      try {
        const [feat, scrs] = await Promise.all([
          base44.entities.ContentItem.filter({ featured: true }, "-downloads", 8).catch(() => []),
          base44.entities.Script.list("-created_date", 4).catch(() => [])
        ]);
        setFeatured(feat);
        setScripts(scrs);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-16 pb-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/15 via-card to-card px-6 py-16 sm:px-12 sm:py-20">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" /> The Bloxd.io creator hub
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-6xl">
            Build, mod &amp; script <span className="text-primary">Bloxd.io</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Download community texture packs, mods and schematics — or craft custom scripts with an AI assistant that thinks, searches, lints and runs Bloxd.io code.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={ctaPrimary} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              {isAuthenticated ? "Open dashboard" : "Get started free"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/texture-packs" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold hover:bg-secondary">
              Browse content
            </Link>
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Featured drops", value: loading ? "—" : featured.length, icon: Star },
          { label: "Community scripts", value: loading ? "—" : scripts.length, icon: Code2 },
          { label: "Content categories", value: 4, icon: Boxes },
          { label: "Free to join", value: "100%", icon: Sparkles }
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

      {/* Featured content */}
      <section>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Featured content</h2>
            <p className="mt-1 text-muted-foreground">The best mods, packs and schematics from the community.</p>
          </div>
          <Link to="/texture-packs" className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline sm:inline-flex">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loading ? (
          <div className="grid place-items-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : featured.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
            New content drops coming soon — be the first to publish!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((item) => (
              <FeaturedCard key={item.id} item={item} to={ctaAccess} />
            ))}
          </div>
        )}
      </section>

      {/* Featured scripts */}
      <section>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Featured scripts</h2>
            <p className="mt-1 text-muted-foreground">Community-made Bloxd.io scripts to learn from and remix.</p>
          </div>
          <Link to="/script-editor" className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline sm:inline-flex">
            Open editor <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loading ? (
          <div className="grid place-items-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : scripts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
            No scripts yet — sign up and publish the first one.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {scripts.map((s) => (
              <Link key={s.id} to={ctaAccess} className="group flex flex-col rounded-2xl border border-border bg-[#0d1117] p-4 hover:border-primary/40 transition-colors">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Terminal className="h-3.5 w-3.5 text-primary" /> {s.author || "Anonymous"}
                </div>
                <h3 className="mt-2 truncate font-semibold">{s.title}</h3>
                <pre className="mt-2 flex-1 overflow-hidden rounded-lg bg-background/60 p-2.5 font-mono text-xs text-muted-foreground leading-relaxed line-clamp-4 whitespace-pre-wrap">{s.code?.slice(0, 140)}</pre>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:underline">
                  View script <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section>
        <h2 className="mb-6 text-2xl font-bold tracking-tight">Explore categories</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            return (
              <Link key={c.to} to={c.to} className={`group rounded-2xl border border-border bg-gradient-to-br ${c.color} p-5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all`}>
                <div className={`grid h-11 w-11 place-items-center rounded-xl bg-background/60 ${c.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{c.title}</h3>
                <p className="mt-0.5 text-sm text-muted-foreground">{c.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground group-hover:text-primary">
                  Explore <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/20 via-card to-card px-6 py-14 text-center sm:px-12">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ready to build something?</h2>
          <p className="mt-3 text-muted-foreground">Join BloxdBase to download community content, publish your own creations, and script with AI assistance.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to={ctaPrimary} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              {isAuthenticated ? "Go to dashboard" : "Create your free account"} <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="https://dc.gg/bloxdbase" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold hover:bg-secondary">
              <DiscordIcon className="h-4 w-4 text-primary" /> Join our Discord
            </a>
            {!isAuthenticated && (
              <Link to="/login" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold hover:bg-secondary">
                Log in
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
