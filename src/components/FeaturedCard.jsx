import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";
import { Download, Heart, Star, ArrowRight } from "lucide-react";

const CATEGORY_LABEL = { texture_pack: "Texture Pack", mod: "Mod", schematic: "Schematic" };

export default function FeaturedCard({ item, to }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5">
      <div className="relative aspect-video overflow-hidden">
        <Image src={item.image_url} fittingType="fill" className="w-full h-full transition-transform duration-300 group-hover:scale-105" />
        {item.featured && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
            <Star className="h-3 w-3" /> Featured
          </span>
        )}
        <span className="absolute right-2 top-2 rounded-full bg-background/80 px-2 py-0.5 text-xs font-medium text-foreground backdrop-blur">
          {CATEGORY_LABEL[item.category] || item.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="truncate font-semibold">{item.title}</h3>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted-foreground">{item.description || "No description provided."}</p>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span className="truncate">by {item.author || "Anonymous"}</span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1"><Heart className="h-3.5 w-3.5" /> {item.likes || 0}</span>
            <span className="flex items-center gap-1"><Download className="h-3.5 w-3.5" /> {item.downloads || 0}</span>
          </span>
        </div>
        <Link
          to={to}
          className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          Get access <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
