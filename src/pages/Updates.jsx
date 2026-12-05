import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Loader2, Plus, Sparkles, Bug, Wrench, ShieldCheck } from "lucide-react";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import ReactMarkdown from "react-markdown";
import PullToRefresh from "@/components/PullToRefresh";

const TYPE_META = {
  feature: { label: "Feature", icon: Sparkles, color: "text-emerald-400 bg-emerald-500/10" },
  fix: { label: "Fix", icon: Bug, color: "text-amber-400 bg-amber-500/10" },
  improvement: { label: "Improvement", icon: Wrench, color: "text-sky-400 bg-sky-500/10" },
  security: { label: "Security", icon: ShieldCheck, color: "text-rose-400 bg-rose-500/10" }
};

export default function Updates() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", version: "", body: "", type: "feature", date: new Date().toISOString().slice(0, 10) });

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.Update.list("-date", 50);
      setUpdates(all);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await base44.entities.Update.create(form);
      setUpdates((prev) => [created, ...prev]);
      setForm({ title: "", version: "", body: "", type: "feature", date: new Date().toISOString().slice(0, 10) });
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Updates</h1>
          <p className="text-muted-foreground mt-1">What's new in BloxdBase.</p>
        </div>
        {isAdmin && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-1.5" /> Post update</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Post a new update</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ut">Title</Label>
                  <Input id="ut" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="uv">Version</Label>
                  <Input id="uv" placeholder="v1.2.0" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="utype">Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger id="utype" className="w-full">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TYPE_META).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ub">Body (markdown supported)</Label>
                <Textarea id="ub" required rows={5} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={saving}>{saving && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />} Publish</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        )}
      </div>

      <PullToRefresh onRefresh={load}>
      {loading ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : updates.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <p className="text-lg">No updates yet.</p>
        </div>
      ) : (
        <div className="relative space-y-6 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-border">
          {updates.map((u) => {
            const meta = TYPE_META[u.type] || TYPE_META.feature;
            const Icon = meta.icon;
            return (
              <div key={u.id} className="relative pl-8">
                <div className={`absolute left-0 top-1.5 grid h-4 w-4 place-items-center rounded-full ${meta.color}`}>
                  <Icon className="h-2.5 w-2.5" />
                </div>
                <div className="rounded-2xl border border-border bg-card p-5">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${meta.color}`}>{meta.label}</span>
                    {u.version && <span className="text-xs font-mono text-muted-foreground">{u.version}</span>}
                    {u.date && <span className="text-xs text-muted-foreground">{u.date}</span>}
                  </div>
                  <h3 className="font-semibold text-lg">{u.title}</h3>
                  <ReactMarkdown className="prose prose-invert prose-sm mt-2 max-w-none [&_code]:bg-secondary [&_code]:px-1 [&_code]:rounded">{u.body}</ReactMarkdown>
                </div>
              </div>
            );
          })}
        </div>
      )}
      </PullToRefresh>
    </div>
  );
}
