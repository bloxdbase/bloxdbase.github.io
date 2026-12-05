import React from "react";

export default function CodeView({ code }) {
  const lines = (code || "").split("\n");
  return (
    <div className="max-h-[60vh] overflow-auto rounded-lg bg-[#0d1117] border border-border font-mono text-xs leading-relaxed">
      {lines.map((line, i) => (
        <div key={i} className="flex hover:bg-white/5">
          <span className="select-none sticky left-0 w-12 shrink-0 text-right pr-3 pl-2 text-muted-foreground/50 border-r border-border bg-[#0d1117] py-0.5">
            {i + 1}
          </span>
          <span className="px-3 py-0.5 text-emerald-300/90 whitespace-pre overflow-x-auto">{line || " "}</span>
        </div>
      ))}
    </div>
  );
}
