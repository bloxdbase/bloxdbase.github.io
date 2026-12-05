import React, { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Save, Plus, X, FileCode, Pencil, Check, Code2, Bot, Copy, Download } from "lucide-react";
import CodeEditor from "@/components/CodeEditor";
import AIAssistant from "@/components/AIAssistant";
import ProblemsBar from "@/components/ProblemsBar";
import { checkProblems } from "@/lib/codeCheck";


const STARTER = `function onPlayerJoin(playerId) {
  api.sendMessage(myId, 'Hello from BloxdBase')
}
`;

const FILE_TEMPLATES = {
  js: 'console.log("Hello from BloxdBase");\n',
  ts: 'const greet = (name: string): string => `Hello ${name}!`;\n\nconsole.log(greet("BloxdBase"));'
};

const EXT_COLOR = {
  js: "text-yellow-400",
  mjs: "text-yellow-400",
  ts: "text-blue-400"
};

// Mock Bloxd.io runtime: a global `api` object plus callback slots.
function makeRuntime(log) {
  const players = new Set(["player_1"]);
  const api = {
    getPlayerIds: () => Array.from(players),
    getPosition: () => [0, 64, 0],
    setPosition: (id, x, y, z) => log(`setPosition ${id} -> ${x}, ${y}, ${z}`),
    getVelocity: () => [0, 0, 0],
    setVelocity: (id, x, y, z) => log(`setVelocity ${id} -> ${x}, ${y}, ${z}`),
    applyImpulse: (id, x, y, z) => log(`applyImpulse ${id} -> ${x}, ${y}, ${z}`),
    getHealth: () => 20,
    setHealth: (id, h) => log(`setHealth ${id} = ${h}`),
    applyHealthChange: (id, amt) => log(`applyHealthChange ${id} ${amt}`),
    getEntityName: (id) => String(id),
    getEntityType: () => "player",
    killLifeform: (id) => log(`killLifeform ${id}`),
    isAlive: () => true,
    checkValid: () => true,
    getEntitiesInRect: () => [],
    setPlayerPose: (id, pose) => log(`setPlayerPose ${id} = ${pose}`),
    changePlayerIntoSkin: (id, part, skin) => log(`changePlayerIntoSkin ${id} ${part} = ${skin}`),
    applyEffect: (id, effect, dur) => log(`applyEffect ${id} ${effect} (${dur})`),
    getEffects: () => [],
    removeEffect: (id, name) => log(`removeEffect ${id} ${name}`),
    setEntityHeading: (id, h) => log(`setEntityHeading ${id} = ${h}`),
    getShieldAmount: () => 0,
    setShieldAmount: (id, s) => log(`setShieldAmount ${id} = ${s}`)
  };
  // Unknown or new GameApi methods (Mob Settings, Client Options, Entity Settings, …)
  // are always treated as valid — they no-op instead of "not a function".
  const apiProxy = new Proxy(api, {
    get(target, prop) {
      if (prop in target) return target[prop];
      return (...args) => log(`${String(prop)}(${args.join(", ")})`);
    }
  });
  return {
    api: apiProxy,
    myId: "player_self",
    playerId: "player_self",
    thisPos: [0, 64, 0],
    ownerDbId: "owner",
    tick: () => {},
    onClose: () => {},
    onPlayerJoin: () => {},
    onPlayerLeave: () => {},
    onPlayerJump: () => {},
    onPlayerChat: () => {},
    onPlayerChangeBlock: () => {},
    onPlayerClick: () => {},
    playerCommand: () => {},
    onRespawnRequest: () => {},
    console: { log, error: (m) => log("[error] " + m), warn: (m) => log("[warn] " + m) }
  };
}

const extOf = (name = "") => name.split(".").pop().toLowerCase();

let _fileSeq = 0;

export default function ScriptEditor() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [files, setFiles] = useState([{ id: "main", name: "index.js", code: STARTER }]);
  const [activeId, setActiveId] = useState("main");
  const [title, setTitle] = useState("Untitled script");
  const [editingTitle, setEditingTitle] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problems, setProblems] = useState([]);
  const [mobileView, setMobileView] = useState("editor");
  const [aiOpen, setAiOpen] = useState(true);

  const activeFile = files.find((f) => f.id === activeId) || files[0];
  const code = activeFile.code;

  const setCode = (newCode) => {
    setFiles((prev) => prev.map((f) => (f.id === activeId ? { ...f, code: newCode } : f)));
  };

  // Problems are detected automatically while you type — no manual lint needed.
  useEffect(() => {
    const t = setTimeout(() => setProblems(checkProblems(code)), 300);
    return () => clearTimeout(t);
  }, [code]);

  const addFile = (ext = "js") => {
    _fileSeq += 1;
    const id = `f${_fileSeq}-${Date.now()}`;
    let name = `index.${ext}`;
    let i = 2;
    while (files.some((f) => f.name === name)) name = `index-${i++}.${ext}`;
    setFiles((prev) => [...prev, { id, name, code: FILE_TEMPLATES[ext] || "" }]);
    setActiveId(id);
  };

  const closeFile = (id) => {
    setFiles((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((f) => f.id !== id);
      if (id === activeId) setActiveId(next[0].id);
      return next;
    });
  };

  // Only .js / .ts names allowed — keep the extension and sanitize the base name.
  const renameFile = (id, name) => {
    setFiles((prev) => prev.map((f) => {
      if (f.id !== id) return f;
      const curExt = extOf(f.name);
      let ext = extOf(name);
      if (ext !== "js" && ext !== "ts") ext = curExt;
      const base = name.replace(/\.[^.]*$/, "").replace(/[^A-Za-z0-9_-]/g, "");
      return { ...f, name: `${base || "index"}.${ext}` };
    }));
  };

  const filesRef = useRef(files);
  filesRef.current = files;

  const createFile = (name, code) => {
    _fileSeq += 1;
    const id = `f${_fileSeq}-${Date.now()}`;
    setFiles((prev) => [...prev, { id, name, code }]);
    setActiveId(id);
  };

  const writeFile = (name, code) => {
    setFiles((prev) => {
      if (prev.find((f) => f.name === name)) return prev.map((f) => (f.name === name ? { ...f, code } : f));
      _fileSeq += 1;
      const id = `f${_fileSeq}-${Date.now()}`;
      return [...prev, { id, name, code }];
    });
  };

  const readFile = (name) => {
    const f = filesRef.current.find((x) => x.name === name);
    return f ? f.code : "";
  };

  const runCode = () => {
    const runtimeProblems = [];
    const scope = makeRuntime(() => {});
    const tryCall = (label, fn) => {
      try { fn(); } catch (e) { runtimeProblems.push({ line: 0, severity: "error", message: `${label}: ${e.message}` }); }
    };
    try {
      new Function("scope", `with(scope){ ${code} }`)(scope);
      tryCall("tick", () => scope.tick && scope.tick(50));
      tryCall("onPlayerJoin", () => scope.onPlayerJoin && scope.onPlayerJoin("player_1", false));
      tryCall("onPlayerChat", () => scope.onPlayerChat && scope.onPlayerChat("player_1", "!heal", "all"));
    } catch (err) {
      runtimeProblems.push({ line: 0, severity: "error", message: "Runtime error: " + err.message });
    }
    setProblems((prev) => [...prev.filter((p) => !p.runtime), ...runtimeProblems.map((p) => ({ ...p, runtime: true }))]);
    if (!runtimeProblems.length) toast({ title: "Script ran without errors" });
  };

  const save = async () => {
    setSaving(true);
    try {
      await base44.entities.Script.create({
        title,
        code,
        author: user?.email?.split("@")[0] || "Anonymous",
        description: ""
      });
      toast({ title: "Script saved to your library" });
    } catch (err) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast({ title: "Copied to clipboard" });
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };

  const downloadFile = () => {
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = activeFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const mobileViews = [
    { id: "editor", label: "Editor", Icon: Code2 },
    { id: "ai", label: "AI", Icon: Bot }
  ];

  return (
    <div className="-mx-4 sm:-mx-6 -my-8 h-[calc(100dvh-9rem)] md:h-[calc(100vh-4rem)] flex flex-col">
      {/* header */}
      <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b border-border bg-card">
        <div className="flex items-center gap-2 min-w-0">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 shrink-0">
            <Code2 className="h-4 w-4 text-primary" />
          </div>
          <h1 className="text-sm font-semibold truncate">World Tools</h1>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button variant="ghost" size="sm" className="h-8 px-2.5" onClick={copyCode} title="Copy active file">
            <Copy className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Copy</span>
          </Button>
          <Button variant="ghost" size="sm" className="h-8 px-2.5" onClick={downloadFile} title="Download active file">
            <Download className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Download</span>
          </Button>
          <Button
            variant={aiOpen ? "secondary" : "default"}
            size="sm"
            className="h-8 px-3"
            onClick={() => setAiOpen((o) => !o)}
          >
            <Bot className="h-3.5 w-3.5 mr-1.5" /> {aiOpen ? "Close AI" : "Open AI"}
          </Button>
        </div>
      </div>

      {/* mobile view switcher */}
      <div className="md:hidden flex items-center gap-1 p-2 border-b border-border bg-card">
        {mobileViews.map((v) => {
          const Icon = v.Icon;
          return (
            <button
              key={v.id}
              onClick={() => setMobileView(v.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium no-select ${mobileView === v.id ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-secondary"}`}
            >
              <Icon className="h-3.5 w-3.5" /> {v.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-3 p-3 sm:p-4 min-h-0">
        {/* editor column */}
        <div className={`flex-1 flex flex-col min-h-0 min-w-0 ${mobileView === "editor" ? "flex" : "hidden"} md:flex`}>
          {/* file tabs + toolbar */}
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-2 py-2 mb-2">
            <div className="flex items-center gap-1 overflow-x-auto min-w-0 flex-1">
              {files.map((f) => {
                return (
                  <div
                    key={f.id}
                    onClick={() => setActiveId(f.id)}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${f.id === activeId ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-secondary"}`}
                  >
                    <FileCode className={`h-3.5 w-3.5 shrink-0 ${EXT_COLOR[extOf(f.name)] || "text-muted-foreground"}`} />
                    <input
                      value={f.name}
                      onChange={(e) => renameFile(f.id, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="bg-transparent outline-none w-20"
                    />
                    {files.length > 1 && (
                      <button onClick={(e) => { e.stopPropagation(); closeFile(f.id); }} className="grid h-6 w-6 md:h-5 md:w-5 place-items-center rounded-md opacity-60 hover:opacity-100 hover:bg-secondary -mr-1 touch-manipulation">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <button title="New file" onClick={() => addFile("js")} className="grid h-9 w-9 md:h-7 md:w-7 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground shrink-0 touch-manipulation">
              <Plus className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 shrink-0">
              {editingTitle ? (
                <>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && setEditingTitle(false)} autoFocus className="h-8 w-44 text-xs" placeholder="Script name" />
                  <Button size="icon" variant="ghost" className="h-9 w-9 md:h-8 md:w-8" onClick={() => setEditingTitle(false)} title="Confirm"><Check className="h-4 w-4" /></Button>
                </>
              ) : (
                <>
                  <span className="text-xs text-muted-foreground truncate max-w-[10rem] hidden lg:inline">{title || "Untitled script"}</span>
                  <Button size="icon" variant="ghost" className="h-9 w-9 md:h-8 md:w-8" onClick={() => setEditingTitle(true)} title="Rename"><Pencil className="h-3.5 w-3.5" /></Button>
                </>
              )}
              <Button onClick={save} disabled={saving} size="sm" variant="secondary" className="h-8">
                {saving ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Save className="h-3.5 w-3.5 mr-1.5" />} Save
              </Button>
            </div>
          </div>

          {/* editor */}
          <div className="flex-1 min-h-0">
            <CodeEditor value={code} onChange={setCode} onRun={runCode} fileName={activeFile.name} />
          </div>

          {/* problems bar */}
          <ProblemsBar problems={problems} />
        </div>

        {/* right panel: AI Assistant */}
        <div className={`${mobileView === "ai" ? "flex-1 flex" : "hidden"} ${aiOpen ? "md:flex" : "md:hidden"} md:w-[340px] md:shrink-0 md:h-auto flex-col min-h-0 gap-2`}>
          <div className="flex-1 min-h-0">
            <AIAssistant files={files} activeFile={activeFile} onCreateFile={createFile} onWriteFile={writeFile} onReadFile={readFile} />
          </div>
        </div>
      </div>
    </div>
  );
}
