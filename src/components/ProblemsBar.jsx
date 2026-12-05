import React from "react";
import { AlertTriangle, CheckCircle2, Bug } from "lucide-react";

// Problems are detected automatically while you type — no lint button needed.
export default function ProblemsBar({ problems = [] }) {
  const count = problems.length;
  return (
    <div className="shrink-0 mt-2 rounded-xl border border-border bg-[#0d1117] overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-card/50 text-xs font-medium text-muted-foreground">
        <Bug className="h-3.5 w-3.5" /> Problems
        <span className={count ? "text-destructive" : "text-emerald-400"}>{count}</span>
      </div>
      <div className="max-h-40 overflow-auto p-3 text-xs space-y-1">
        {count ? (
          problems.map((p, i) => (
            <div key={i} className="flex gap-2">
              {p.severity === "error" ? (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-yellow-500" />
              )}
              <span>
                {p.line > 0 && <span className="font-mono text-muted-foreground">L{p.line}: </span>}
                {p.message}
              </span>
            </div>
          ))
        ) : (
          <div className="text-emerald-400">No problems found. 🎉</div>
        )}
      </div>
    </div>
  );
}
