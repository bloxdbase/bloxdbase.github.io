import React from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ExternalLink } from "lucide-react";

export default function GameModal({ game, open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[95vw] p-0 overflow-hidden bg-card border-border h-[85vh]">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
          <DialogTitle className="font-semibold text-sm">{game.title}</DialogTitle>
          <a
            href={game.url}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-primary hover:underline inline-flex items-center gap-1"
          >
            Open in new tab <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <iframe
          src={game.url}
          title={game.title}
          className="w-full h-[calc(85vh-2.75rem)] bg-secondary"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock"
          allow="fullscreen"
        />
      </DialogContent>
    </Dialog>
  );
}
