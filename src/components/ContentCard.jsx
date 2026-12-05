import React, { useState } from "react";
import { Download, Heart, Star, Copy, Check, Eye } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import CodeView from "@/components/CodeView";
import Viewer3D from "@/components/Viewer3D";

export default function ContentCard({ item, onLike, onDownload }) {
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState(false);
  const [viewCode, setViewCode] = useState(false);
  const isMod = item.category === "mod";
  const isSchematic = item.category === "schematic";

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(item.code || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast({ title: "Couldn't copy code", variant: "destructive" });
    }
  };

  return (
    <div className="group rounded-2xl border border-border bg-card overflow-hidden transition-all hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5">
      <div className="relative aspect-video overflow-hidden bg-secondary">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.title}
            onClick={!isMod ? () => setPreview(true) : undefined}
            className={`w-full h-full transition-transform duration-300 group-hover:scale-105 ${!isMod ? "cursor-zoom-in" : ""}`}
            fittingType="fill"
          />
        ) : (
          <div className="w-full h-full grid place-items-center text-muted-foreground text-sm">No preview</div>
        )}
        {item.featured && (
          <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
            <Star className="h-3 w-3" /> Featured
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-base truncate">{item.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1 min-h-[2.5rem]">{item.description || "No description"}</p>
        <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
          <span className="truncate">by {item.author || "Unknown"}</span>
          <div className="flex items-center gap-3">
            {!isMod && <span className="flex items-center gap-1"><Download className="h-3.5 w-3.5" />{item.downloads || 0}</span>}
            <button onClick={() => onLike(item)} className="flex items-center gap-1 hover:text-primary transition-colors">
              <Heart className="h-3.5 w-3.5" />{item.likes || 0}
            </button>
          </div>
        </div>
        {item.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {item.tags.slice(0, 3).map((t) => (
              <span key={t} className="rounded-md bg-secondary px-2 py-0.5 text-xs text-muted-foreground">{t}</span>
            ))}
          </div>
        )}

        {isMod ? (
          <>
            {item.code && (
              <pre className="mt-3 max-h-24 overflow-auto rounded-lg bg-[#0d1117] border border-border p-2 text-xs font-mono text-emerald-300/90 whitespace-pre-wrap break-all line-clamp-5">{item.code}</pre>
            )}
            <div className="flex gap-2 mt-3">
              <Button size="sm" variant="secondary" className="flex-1" onClick={() => setViewCode(true)} disabled={!item.code}>
                <Eye className="h-4 w-4 mr-1.5" /> View code
              </Button>
              <Button size="sm" variant="outline" className="flex-1" onClick={copyCode} disabled={!item.code}>
                {copied ? <Check className="h-4 w-4 mr-1.5" /> : <Copy className="h-4 w-4 mr-1.5" />} {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </>
        ) : (
          <div className="flex gap-2 mt-4">
            <Button size="sm" variant="secondary" className="flex-1" onClick={() => setPreview(true)}>
              <Eye className="h-4 w-4 mr-1.5" /> 3D Preview
            </Button>
            <Button size="sm" variant="outline" className="flex-1" onClick={() => onDownload(item)}>
              <Download className="h-4 w-4 mr-1.5" /> Download
            </Button>
          </div>
        )}
      </div>

      {isMod && (
        <Dialog open={viewCode} onOpenChange={setViewCode}>
          <DialogContent className="max-w-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{item.title} — code</h3>
              <Button size="sm" variant="secondary" onClick={copyCode}>
                {copied ? <Check className="h-4 w-4 mr-1.5" /> : <Copy className="h-4 w-4 mr-1.5" />} Copy
              </Button>
            </div>
            <CodeView code={item.code} />
          </DialogContent>
        </Dialog>
      )}

      {!isMod && (
        <Dialog open={preview} onOpenChange={setPreview}>
          <DialogContent className="max-w-3xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">{item.title}</h3>
              <span className="text-xs text-muted-foreground">{isSchematic ? "Schematic" : "Texture pack"} · 3D preview</span>
            </div>
            <Viewer3D image={item.image_url} type={isSchematic ? "schematic" : "texture"} />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
