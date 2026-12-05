import React, { useState } from "react";
import GameModal from "@/components/GameModal";
import { Play, ExternalLink } from "lucide-react";

export default function GameCard({ game }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div
        onClick={() => setOpen(true)}
        className="group relative rounded-2xl border border-border bg-card overflow-hidden cursor-pointer hover:border-primary/40 transition-colors"
      >
        <div className="aspect-video w-full bg-gradient-to-br from-primary/20 via-secondary to-secondary grid place-items-center">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-primary/90 text-primary-foreground shadow-lg group-hover:scale-110 transition-transform">
            <Play className="h-6 w-6 ml-0.5" />
          </div>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <div className="min-w-0">
            <div className="font-semibold text-sm truncate">{game.title}</div>
            <div className="text-xs text-muted-foreground truncate">{game.blurb}</div>
          </div>
          <a
            href={game.url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-xs text-primary hover:underline inline-flex items-center gap-1 shrink-0 ml-2"
          >
            Open <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
      <GameModal game={game} open={open} onOpenChange={setOpen} />
    </>
  );
}
