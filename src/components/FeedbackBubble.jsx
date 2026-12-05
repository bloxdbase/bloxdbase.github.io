import React, { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { MessageSquare, X, Send, Loader2 } from "lucide-react";

const OWNER_EMAIL = "dimplesforreal@gmail.com";

export default function FeedbackBubble() {
  const { user, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  if (!isAuthenticated) return null;

  const submit = async () => {
    if (!message.trim() || sending) return;
    setSending(true);
    const userName = user?.full_name || user?.email?.split("@")[0] || "A user";
    const userEmail = user?.email || "";
    try {
      await base44.entities.Feedback.create({ message, user_name: userName, user_email: userEmail });
    } catch {}
    try {
      await base44.integrations.Core.SendEmail({
        to: OWNER_EMAIL,
        subject: `${userName} has sent feedback`,
        body: `${userName} (${userEmail}) has sent feedback:\n\n${message}`
      });
    } catch {}
    setMessage("");
    setOpen(false);
    toast({ title: "Thanks for your feedback!", description: "We've received your message." });
    setSending(false);
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 rounded-2xl border border-border bg-card shadow-2xl shadow-black/40 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-primary/5">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold">Send feedback</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-3">
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what you think…"
              className="resize-none min-h-[100px] text-sm"
            />
            <Button onClick={submit} disabled={sending || !message.trim()} className="w-full mt-2">
              {sending ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Send className="h-4 w-4 mr-1.5" />} Send feedback
            </Button>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-xl shadow-primary/30 hover:bg-primary/90 transition-colors"
        aria-label="Send feedback"
      >
        {open ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </button>
    </>
  );
}
