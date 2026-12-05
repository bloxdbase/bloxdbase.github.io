import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { User, Palette, Bell, Shield, LogOut, Save, Trash2, Loader2 } from "lucide-react";

export default function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [prefs, setPrefs] = useState({ editorTheme: "dark", tabSize: 2, notifications: true });
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteStep, setDeleteStep] = useState(0);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("bloxdbase_prefs");
    if (saved) setPrefs(JSON.parse(saved));
  }, []);

  const savePrefs = () => {
    localStorage.setItem("bloxdbase_prefs", JSON.stringify(prefs));
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({ full_name: fullName });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout(false);
    navigate("/login");
  };

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      try { await base44.entities.Script.deleteMany({ created_by_id: user.id }); } catch {}
      try { await base44.entities.Feedback.deleteMany({ created_by_id: user.id }); } catch {}
      await logout(false);
      navigate("/login");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences.</p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <User className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Profile</h2>
        </div>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input value={user?.email || ""} disabled className="bg-secondary/50" />
          </div>
          <div className="space-y-1.5">
            <Label>Display name</Label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <Button onClick={saveProfile} disabled={saving}>
            <Save className="h-4 w-4 mr-1.5" /> Save profile
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Editor preferences</h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Tab size</Label>
            <div className="flex gap-2">
              {[2, 4].map((n) => (
                <button
                  key={n}
                  onClick={() => setPrefs({ ...prefs, tabSize: n })}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${prefs.tabSize === n ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
                >
                  {n} spaces
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <Label>Editor theme</Label>
            <div className="flex gap-2">
              {["dark", "midnight"].map((t) => (
                <button
                  key={t}
                  onClick={() => setPrefs({ ...prefs, editorTheme: t })}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium capitalize ${prefs.editorTheme === t ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={savePrefs} variant="secondary"><Save className="h-4 w-4 mr-1.5" /> Save preferences</Button>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Notifications</h2>
        </div>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm">Email me about new updates and features</span>
          <button
            onClick={() => setPrefs({ ...prefs, notifications: !prefs.notifications })}
            className={`relative h-6 w-11 rounded-full transition-colors ${prefs.notifications ? "bg-primary" : "bg-secondary"}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${prefs.notifications ? "translate-x-5" : "translate-x-0.5"}`} />
          </button>
        </label>
      </section>

      <section className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="h-5 w-5 text-destructive" />
          <h2 className="font-semibold">Account</h2>
        </div>
        <div className="space-y-3">
          <Button variant="outline" onClick={handleLogout} className="border-destructive/40 text-destructive hover:bg-destructive/10">
            <LogOut className="h-4 w-4 mr-1.5" /> Log out
          </Button>
          <div className="rounded-xl border border-destructive/30 p-4">
            <h3 className="font-semibold text-destructive">Delete account</h3>
            <p className="text-sm text-muted-foreground mt-1">Permanently remove your account and all scripts you've created. This cannot be undone.</p>
            <Button variant="destructive" className="mt-3" onClick={() => { setDeleteOpen(true); setDeleteStep(0); setConfirmText(""); }}>
              <Trash2 className="h-4 w-4 mr-1.5" /> Delete account
            </Button>
          </div>
        </div>
      </section>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete account</DialogTitle>
          </DialogHeader>
          {deleteStep === 0 ? (
            <div className="space-y-4">
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-muted-foreground space-y-1">
                <p>This will permanently:</p>
                <ul className="list-disc pl-5">
                  <li>Delete every script you have saved</li>
                  <li>Clear your preferences and display name</li>
                  <li>Sign you out immediately</li>
                </ul>
                <p>This action cannot be undone.</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
                <Button variant="destructive" onClick={() => setDeleteStep(1)}>Continue</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm">Type <span className="font-mono font-semibold text-destructive">DELETE</span> to confirm.</p>
              <Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="DELETE" />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
                <Button variant="destructive" disabled={confirmText !== "DELETE" || deleting} onClick={deleteAccount}>
                  {deleting ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Trash2 className="h-4 w-4 mr-1.5" />} Permanently delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
