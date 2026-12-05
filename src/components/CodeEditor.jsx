import React, { useRef, useMemo, useState, useEffect } from "react";
import { Play, RotateCcw, Zap, Braces, Variable, Box, Key, Type } from "lucide-react";
import { highlightCode, langOf } from "@/lib/highlight";
import { BLOXD_API, BLOXD_CALLBACKS, BLOXD_BUILTINS, GAME_API_ENTRY, API_OPTIONS, JS_KEYWORDS } from "@/lib/bloxdApi";

const PAIRS = { "{": "}", "[": "]", "(": ")" };

// VS Code codicon-style kinds for the suggest widget
const KIND_STYLES = {
  method: { Icon: Braces, color: "#d16d86" },
  event: { Icon: Zap, color: "#ee9d28" },
  variable: { Icon: Variable, color: "#75beff" },
  object: { Icon: Box, color: "#4ec9b0" },
  keyword: { Icon: Key, color: "#c586c0" },
  function: { Icon: Braces, color: "#b180d7" },
  string: { Icon: Type, color: "#ce9178" }
};

const kindOf = (s) => {
  if (s.kind) return s.kind;
  if (s === GAME_API_ENTRY) return "object";
  if (s.afterDot || s.name.startsWith("api.")) return "method";
  if (/^(tick|onClose|on[A-Z]|playerCommand)/.test(s.name)) return "event";
  return "variable";
};

export default function CodeEditor({ value, onChange, onRun, fileName = "index.js" }) {
  const lang = langOf(fileName);
  const taRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);
  const boxRef = useRef(null);

  const lineCount = useMemo(() => value.split("\n").length, [value]);

  const syncScroll = () => {
    if (!taRef.current || !preRef.current || !gutterRef.current) return;
    preRef.current.scrollTop = taRef.current.scrollTop;
    preRef.current.scrollLeft = taRef.current.scrollLeft;
    gutterRef.current.scrollTop = taRef.current.scrollTop;
  };

  const handleKey = (e) => {
    const ta = taRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;

    // Suggestion popup keyboard navigation (like a real IDE)
    if (suggestions.length && dismissedWord !== currentWord) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx((i) => (i + 1) % suggestions.length); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx((i) => (i - 1 + suggestions.length) % suggestions.length); return; }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); const s = suggestions[activeIdx]; insertSnippet(s.snippet, s.afterDot); return; }
      if (e.key === "Escape") { e.preventDefault(); setDismissedWord(currentWord); return; }
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const indentStart = start;
      const next = value.slice(0, start) + "  " + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = indentStart + 2;
        setCaret(indentStart + 2);
      });
      return;
    }

    // Auto-close {, [ and (
    if (PAIRS[e.key] && start === end) {
      e.preventDefault();
      onChange(value.slice(0, start) + e.key + PAIRS[e.key] + value.slice(end));
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 1;
        setCaret(start + 1);
      });
      return;
    }

    // Skip over a closing bracket that's already there
    if ((e.key === "}" || e.key === "]" || e.key === ")") && start === end && value[start] === e.key) {
      e.preventDefault();
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 1;
        setCaret(start + 1);
      });
      return;
    }

    // Quotes: typing " or ' duplicates it (auto-close); re-typing skips over the closing quote
    if ((e.key === '"' || e.key === "'") && start === end) {
      if (value[start] === e.key) {
        e.preventDefault();
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = start + 1;
          setCaret(start + 1);
        });
        return;
      }
      if (value[start] === undefined || !/[\w$'"`]/.test(value[start])) {
        e.preventDefault();
        onChange(value.slice(0, start) + e.key + e.key + value.slice(end));
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = start + 1;
          setCaret(start + 1);
        });
        return;
      }
    }

    // Enter: auto-indent like a real code editor
    if (e.key === "Enter" && start === end) {
      e.preventDefault();
      const before = value.slice(0, start);
      const after = value.slice(end);
      const lineStart = before.lastIndexOf("\n") + 1;
      const line = before.slice(lineStart);
      const indent = (line.match(/^[ \t]*/) || [""])[0];
      const trimmed = line.trimEnd();
      const opensBlock = /[{[(]$/.test(trimmed);
      const closerAhead = opensBlock && PAIRS[trimmed[trimmed.length - 1]] === after[0];
      let insert, cursor;
      if (closerAhead) {
        insert = "\n" + indent + "  " + "\n" + indent;
        cursor = start + 1 + indent.length + 2;
      } else if (opensBlock) {
        insert = "\n" + indent + "  ";
        cursor = start + insert.length;
      } else {
        insert = "\n" + indent;
        cursor = start + insert.length;
      }
      onChange(before + insert + after);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = cursor;
        setCaret(cursor);
      });
    }
  };

  const [caret, setCaret] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [dismissedWord, setDismissedWord] = useState(null);
  const activeRef = useRef(null);
  const currentWord = useMemo(() => {
    const left = value.slice(0, caret);
    const m = left.match(/[A-Za-z0-9_.$]+$/);
    return m ? m[0] : "";
  }, [value, caret]);

  // Symbols defined in the current code — functions and object methods, suggested with their arguments
  const userSymbols = useMemo(() => {
    const out = [];
    const has = (name) => out.some((s) => s.name === name);
    const addFn = (name, args, description) => {
      if (!has(name)) out.push({ name, signature: `function ${name}(${args})`, description, snippet: `${name}()`, kind: "function" });
    };
    let m;
    // function declarations
    const reDecl = /function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/g;
    while ((m = reDecl.exec(value))) addFn(m[1], m[2], "Function defined in this file.");
    // arrow functions: const name = (args) => …  /  const name = arg => …
    const reArrow = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?(?:\(([^)]*)\)|([A-Za-z_$][\w$]*))\s*=>/g;
    while ((m = reArrow.exec(value))) addFn(m[1], m[2] || m[3] || "", "Arrow function defined in this file.");
    // function expressions: const name = function (args) …
    const reExpr = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function\s*\(([^)]*)\)/g;
    while ((m = reExpr.exec(value))) addFn(m[1], m[2], "Function defined in this file.");
    // object literals: const Obj = { method(a) {…}, prop: (a) => …, other: function (a) {…} }
    const reObj = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\{/g;
    while ((m = reObj.exec(value))) {
      const objName = m[1];
      let i = m.index + m[0].length, depth = 1;
      while (i < value.length && depth > 0) {
        if (value[i] === "{") depth++;
        else if (value[i] === "}") depth--;
        i++;
      }
      const body = value.slice(m.index, i);
      // shorthand methods: method(args) { … }
      const reShorthand = /([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/g;
      const nonName = /^(function|if|for|while|switch|catch)$/;
      let mm;
      while ((mm = reShorthand.exec(body))) {
        if (nonName.test(mm[1])) continue;
        const fullName = `${objName}.${mm[1]}`;
        if (!has(fullName)) {
          out.push({ name: fullName, signature: `${objName}.${mm[1]}(${mm[2]})`, description: `Method of ${objName}, defined in this file.`, snippet: `${fullName}()`, kind: "method" });
        }
      }
      // function-valued properties: prop: (args) => …  /  prop: function (args) { …
      const rePropFn = /([A-Za-z_$][\w$]*)\s*:\s*(?:async\s+|function\s*)*(?:\(([^)]*)\)|([A-Za-z_$][\w$]*))\s*(?:=>|\{)/g;
      while ((mm = rePropFn.exec(body))) {
        const fullName = `${objName}.${mm[1]}`;
        if (!has(fullName)) {
          out.push({ name: fullName, signature: `${objName}.${mm[1]}(${mm[2] || mm[3] || ""})`, description: `Method of ${objName}, defined in this file.`, snippet: `${fullName}()`, kind: "method" });
        }
      }
    }
    return out;
  }, [value]);

  const suggestions = useMemo(() => {
    const lower = currentWord.toLowerCase();

    // Option / setting / sound values inside option-taking api calls, e.g. api.setClientOption(myId, 'Cam…
    const before = value.slice(0, caret);
    const optCall = before.match(/api\.(\w+)\s*\(([^()]*)$/);
    if (optCall && API_OPTIONS[optCall[1]]) {
      const opt = API_OPTIONS[optCall[1]];
      const inside = optCall[2];
      const strMatch = inside.match(/['"]([\w]*)$/);
      const keyMatch = !strMatch && inside.match(/\{\s*([\w]*)$/);
      const ctx = strMatch || keyMatch;
      if (ctx) {
        const typed = (ctx[1] || "").toLowerCase();
        const list = strMatch ? opt.names : opt.keys;
        const matches = list.filter((o) => o.toLowerCase().startsWith(typed));
        if (matches.length) {
          return matches.map((o) => ({ name: o, signature: `'${o}'`, description: opt.desc, snippet: o, kind: "string" }));
        }
      }
    }

    if (!currentWord) return [];
    if (lower === "api") return [GAME_API_ENTRY, ...BLOXD_API.filter((e) => e.name.startsWith("api."))];
    if (lower.startsWith("api.")) {
      return BLOXD_API.filter((e) => e.name.startsWith("api.") && e.name.toLowerCase().startsWith(lower));
    }
    if (lower.includes(".")) {
      const seg = lower.split(".").pop();
      const objMethods = userSymbols.filter((s) => s.name.includes(".") && s.name.toLowerCase().startsWith(lower));
      const builtins = seg ? BLOXD_BUILTINS.filter((b) => b.name.toLowerCase().startsWith(seg)) : [];
      return [...objMethods, ...builtins];
    }
    const callbacks = BLOXD_CALLBACKS.filter((c) => c.name.toLowerCase().startsWith(lower));
    const globals = BLOXD_API.filter((e) => !e.name.startsWith("api.") && e.name.toLowerCase().startsWith(lower));
    const keywords = JS_KEYWORDS.filter((k) => k.name.toLowerCase().startsWith(lower));
    const fns = userSymbols.filter((f) => !f.name.includes(".") && f.name.toLowerCase().startsWith(lower));
    return [...callbacks, ...globals, ...keywords, ...fns];
  }, [currentWord, value, caret, userSymbols]);

  useEffect(() => { setActiveIdx(0); }, [currentWord]);
  useEffect(() => { activeRef.current?.scrollIntoView({ block: "nearest" }); }, [activeIdx]);
  const popupOpen = suggestions.length > 0 && dismissedWord !== currentWord;

  // Anchor the popup at the caret, like Monaco's suggest widget
  const popupPos = useMemo(() => {
    const before = value.slice(0, caret);
    const line = before.split("\n").length - 1;
    const col = before.length - (before.lastIndexOf("\n") + 1);
    const w = boxRef.current?.clientWidth || 800;
    const h = boxRef.current?.clientHeight || 600;
    const left = Math.max(60, Math.min(60 + col * 8.4, w - 432));
    const top = Math.max(8, Math.min(12 + (line + 1) * 24, h - 330));
    return { top, left };
  }, [caret, value]);

  const insertSnippet = (snippet, afterDot = false) => {
    const ta = taRef.current;
    const pos = ta.selectionStart ?? value.length;
    const left = value.slice(0, pos);
    const right = value.slice(pos);
    const match = left.match(/[A-Za-z0-9_.$]+$/);
    let start = match ? pos - match[0].length : pos;
    if (afterDot) {
      const dotIdx = left.lastIndexOf(".");
      if (dotIdx !== -1 && dotIdx + 1 > start) start = dotIdx + 1;
    }
    onChange(value.slice(0, start) + snippet + right);
    const openIdx = snippet.indexOf("{\n  \n}");
    let cursor = openIdx !== -1 ? start + openIdx + 2 : start + snippet.length;
    if (snippet.endsWith("()")) cursor = start + snippet.length - 1;
    requestAnimationFrame(() => {
      ta.focus();
      ta.selectionStart = ta.selectionEnd = cursor;
      setCaret(cursor);
    });
  };

  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1).join("\n");

  return (
    <div className="flex flex-col h-full rounded-xl border border-border bg-[#0d1117] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-card/50">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500/80" />
          <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
          <span className="h-3 w-3 rounded-full bg-green-500/80" />
          <span className="ml-2 text-xs text-muted-foreground font-mono truncate">{fileName}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => onChange("")} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 px-2 py-1 rounded hover:bg-secondary">
            <RotateCcw className="h-3.5 w-3.5" /> Clear
          </button>
          <button onClick={onRun} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
            <Play className="h-3.5 w-3.5" /> Run
          </button>
        </div>
      </div>

      <div ref={boxRef} className="relative flex flex-1 overflow-hidden">
        <div
          ref={gutterRef}
          className="select-none overflow-hidden py-3 px-2 text-right text-sm font-mono text-muted-foreground/50 bg-[#0d1117] border-r border-border"
          style={{ minWidth: "3rem" }}
        >
          <pre className="m-0">{lineNumbers}</pre>
        </div>
        <pre
          ref={preRef}
          aria-hidden="true"
          className="absolute inset-0 left-12 m-0 overflow-auto py-3 px-3 text-sm font-mono leading-6 pointer-events-none whitespace-pre"
          dangerouslySetInnerHTML={{ __html: highlightCode(value, lang) + "\n" }}
        />
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => { onChange(e.target.value); setCaret(e.target.selectionStart); }}
          onSelect={(e) => setCaret(e.target.selectionStart)}
          onKeyUp={(e) => setCaret(e.target.selectionStart)}
          onScroll={syncScroll}
          onKeyDown={handleKey}
          spellCheck={false}
          className="absolute inset-0 left-12 w-[calc(100%-3rem)] resize-none overflow-auto py-3 px-3 text-sm font-mono leading-6 bg-transparent text-transparent caret-primary outline-none whitespace-pre"
        />

        {popupOpen && (
          <div
            style={{ top: popupPos.top, left: popupPos.left }}
            className="absolute z-20 w-[420px] overflow-hidden rounded border border-[#454545] bg-[#252526] shadow-2xl shadow-black/60"
          >
            <div className="max-h-[264px] overflow-auto">
              {suggestions.map((s, i) => {
                const parenIdx = s.signature.indexOf("(");
                const closeIdx = s.signature.indexOf(")");
                const label = s.name.startsWith("api.") ? s.name.slice(4) : s.name;
                const params = parenIdx === -1 ? "" : s.signature.slice(parenIdx, closeIdx === -1 ? undefined : closeIdx + 1);
                const K = KIND_STYLES[kindOf(s)];
                return (
                  <div
                    key={s.name}
                    ref={i === activeIdx ? activeRef : null}
                    onMouseEnter={() => setActiveIdx(i)}
                    onMouseDown={(e) => { e.preventDefault(); insertSnippet(s.snippet, s.afterDot); }}
                    className={`flex h-[22px] cursor-pointer items-center gap-2 px-2 text-sm font-mono ${i === activeIdx ? "bg-[#04395e]" : "hover:bg-[#2a2d2e]"}`}
                  >
                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-[3px]" style={{ backgroundColor: `${K.color}33` }}>
                      <K.Icon className="h-3 w-3" style={{ color: K.color }} />
                    </span>
                    <span className="shrink-0 truncate font-mono text-[#cccccc]">{label}</span>
                    {params && <span className="truncate font-mono text-[#858585]">{params}</span>}
                  </div>
                );
              })}
            </div>
            {suggestions[activeIdx]?.description && (
              <div className="max-h-20 overflow-auto border-t border-[#454545] px-3 py-2 text-[11px] leading-snug text-[#a0a0a0]">
                {suggestions[activeIdx].description}
              </div>
            )}
            <div className="flex items-center justify-between border-t border-[#454545] bg-[#1e1e1e] px-2 py-1 text-[10px] text-[#858585]">
              <span>{suggestions.length} results</span>
              <span>↑↓ Enter Esc</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
