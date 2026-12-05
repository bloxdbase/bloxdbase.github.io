import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Loader2, Plus, Search, Sparkles } from "lucide-react";
import ContentCard from "@/components/ContentCard";
import PullToRefresh from "@/components/PullToRefresh";

const DEFAULT_IMG = {
  texture_pack: "https://images.unsplash.com/photo-1551966775-a4ddc82203d6?w=800",
  mod: "https://images.unsplash.com/photo-1511512578047-dfb367756912?w=800",
  schematic: "https://images.unsplash.com/photo-1550745155-2c44e0b3d4b3?w=800"
};

export default function CategoryListing({ category, title, subtitle, accent }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", author: "", image_url: "", download_url: "", tags: "", code: "" });

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.ContentItem.filter({ category }, "-created_date", 100);
      setItems(all);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [category]);

  const filtered = items.filter((i) =>
    !query || i.title?.toLowerCase().includes(query.toLowerCase()) || i.description?.toLowerCase().includes(query.toLowerCase())
  );

  const handleLike = async (item) => {
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, likes: (i.likes || 0) + 1 } : i)));
    try { await base44.entities.ContentItem.update(item.id, { likes: (item.likes || 0) + 1 }); } catch {}
  };

  const handleDownload = async (item) => {
    if (item.download_url) window.open(item.download_url, "_blank");
    try {
      await base44.entities.ContentItem.update(item.id, { downloads: (item.downloads || 0) + 1 });
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, downloads: (i.downloads || 0) + 1 } : i)));
    } catch {}
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await base44.entities.ContentItem.create({
        title: form.title,
        description: form.description,
        category,
        author: form.author || user?.email?.split("@")[0] || "Anonymous",
        image_url: form.image_url || DEFAULT_IMG[category],
        download_url: form.download_url,
        code: category === "mod" ? form.code : undefined,
        tags: form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        downloads: 0,
        likes: 0,
        featured: false
      });
      setItems((prev) => [created, ...prev]);
      setForm({ title: "", description: "", author: "", image_url: "", download_url: "", tags: "", code: "" });
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            {accent && <Sparkles className="h-7 w-7 text-primary" />}
            {title}
          </h1>
          <p className="text-muted-foreground mt-1">{subtitle}</p>
        </div>
        {isAdmin && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-1.5" /> Upload {title.replace(/s$/, "")}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload a new {title.replace(/s$/, "").toLowerCase()}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="t">Title</Label>
                <Input id="t" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="d">Description</Label>
                <Textarea id="d" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="a">Author</Label>
                  <Input id="a" value={form.author} placeholder="Your name" onChange={(e) => setForm({ ...form, author: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tg">Tags (comma separated)</Label>
                  <Input id="tg" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="i">Image URL</Label>
                <Input id="i" placeholder="https://..." value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
              </div>
              {category === "mod" ? (
                <div className="space-y-1.5">
                  <Label htmlFor="code">Code (to paste in)</Label>
                  <Textarea id="code" rows={5} required placeholder="api.setPosition(playerId, x, y, z)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="dl">Download URL</Label>
                  <Input id="dl" required placeholder="https://..." value={form.download_url} onChange={(e) => setForm({ ...form, download_url: e.target.value })} />
                </div>
              )}
              <DialogFooter>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />} Publish
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        )}
      </div>

      <PullToRefresh onRefresh={load}>
        <div className="relative mb-6 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>

        {loading ? (
          <div className="grid place-items-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-lg">Nothing here yet.</p>
            <p className="text-sm mt-1">Be the first to upload a {title.replace(/s$/, "").toLowerCase()}.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((item) => (
              <ContentCard key={item.id} item={item} onLike={handleLike} onDownload={handleDownload} />
            ))}
          </div>
        )}
      </PullToRefresh>
    </div>
  );
}
