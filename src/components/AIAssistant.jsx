import React, { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send, User, Search, FileCode, Pencil } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { BLOXD_API_REFERENCE } from "@/lib/bloxdApi";

const LOGO = "https://media.base44.com/images/public/6a8733993f1dd8f5d2e70e74/abb33148e6de0147ec17cf42f2237a83_generated_image.png";

const SYSTEM = `You are BloxdBase AI, an expert agent for writing Bloxd.io JavaScript scripts. You can also recreate popular Roblox games (obbies, tycoons, murder mystery, simulators, sword fights, etc.) as Bloxd.io scripts — translate Roblox mechanics into Bloxd.io api.* calls and callbacks.
Bloxd.io scripting API (global "api" object + callback assignments + globals):
${BLOXD_API_REFERENCE}

You operate step by step and may use tools repeatedly until the task is complete.
Available actions:
- search: search the Bloxd.io documentation at https://bloxd.io/docs and GitHub (e.g. the Bloxdy/code-api reference and community script repos) for API details and examples (set "searchQuery"). Use when you need current or unknown API details.
- create_tab: create a new file tab (set "filename", optionally "code"). Use to organize multi-file scripts.
- write_tab: write code into a tab (set "filename" and "code"). The tab is created if it doesn't exist. This is how you write/edit scripts.
- read_tab: read a tab's current code (set "filename") to inspect what's there.
- answer: give your final answer to the user (set "answer"). Stop here.
Always reason in "thought", then pick exactly ONE action. Prefer writing real, working code into tabs with write_tab. Only JavaScript (.js) and TypeScript (.ts) files are supported — always create and write files with those extensions. When done, answer with a short summary of what you changed and which tabs you touched.`;

const ACTION_SCHEMA = {
  type: "object",
  properties: {
    thought: { type: "string" },
    action: { type: "string", enum: ["search", "create_tab", "write_tab", "read_tab", "answer"] },
    filename: { type: "string" },
    code: { type: "string" },
    searchQuery: { type: "string" },
    answer: { type: "string" }
  },
  required: ["thought", "action"]
};

export default function AIAssistant({ files, activeFile, onCreateFile, onWriteFile, onReadFile }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [step, setStep] = useState(0);
  const [thoughtText, setThoughtText] = useState("");
  const [activity, setActivity] = useState([]);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking, activity]);

  const send = async (text) => {
    if (!text.trim() || thinking) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    setThinking(true);
    setStep(0);
    setThoughtText("");
    setActivity([]);

    let tabNames = (files || []).map((f) => f.name);
    let activeName = activeFile?.name || "index.js";
    let activeCode = activeFile?.code || "";
    const transcript = [];
    let lastAnswer = null;
    const MAX_STEPS = 12;

    for (let i = 0; i < MAX_STEPS; i++) {
      setStep(i + 1);
      const fileOverview = tabNames.length ? tabNames.map((n) => `- ${n}${n === activeName ? " (active)" : ""}`).join("\n") : "(none)";

      const prompt = `${SYSTEM}

Current open tabs:
${fileOverview}

Active tab "${activeName}" code:
\`\`\`js
${activeCode}
\`\`\`

${transcript.length ? "Steps so far:\n" + transcript.map((t, idx) => `${idx + 1}. ${t}`).join("\n") + "\n" : ""}User request: ${text}

Respond with JSON: { thought, action, filename, code, searchQuery, answer }.`;

      let res;
      try {
        res = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: ACTION_SCHEMA });
      } catch (err) {
        lastAnswer = "⚠️ Something went wrong: " + (err.message || "unknown error");
        break;
      }

      const thought = res.thought || "working…";
      setThoughtText(thought);
      const action = res.action;

      if (action === "answer" || !action) {
        lastAnswer = res.answer || "Done.";
        break;
      } else if (action === "search") {
        setActivity((a) => [...a, { icon: Search, text: `Searching docs: ${res.searchQuery || "Bloxd.io API"}` }]);
        try {
          const s = await base44.integrations.Core.InvokeLLM({
            prompt: `Search the Bloxd.io Code API documentation at https://bloxd.io/docs and GitHub repositories (such as the Bloxdy/code-api reference) for: ${res.searchQuery || "the Bloxd.io scripting API"}. Summarize the relevant callbacks, api.* methods, Mob Settings, Client Options, Entity Settings, and code examples.`,
            model: "gemini_3_flash",
            add_context_from_internet: true
          });
          const out = typeof s === "string" ? s : JSON.stringify(s);
          transcript.push(`searched "${res.searchQuery}" -> ${out.slice(0, 2000)}`);
        } catch (e) {
          transcript.push(`search failed: ${e.message}`);
        }
      } else if (action === "create_tab") {
        const name = res.filename || `file${Date.now()}.js`;
        onCreateFile(name, res.code || "");
        if (!tabNames.includes(name)) tabNames.push(name);
        if (name === activeName) activeCode = res.code || "";
        setActivity((a) => [...a, { icon: FileCode, text: `Created tab ${name}` }]);
        transcript.push(`created tab "${name}"${res.code ? " with code" : " (empty)"}`);
      } else if (action === "write_tab") {
        const name = res.filename || activeName;
        onWriteFile(name, res.code || "");
        if (!tabNames.includes(name)) tabNames.push(name);
        if (name === activeName) activeCode = res.code || "";
        setActivity((a) => [...a, { icon: Pencil, text: `Wrote code to ${name}` }]);
        transcript.push(`wrote code into tab "${name}"`);
      } else if (action === "read_tab") {
        const name = res.filename || activeName;
        const c = onReadFile(name) || "";
        if (name === activeName) activeCode = c;
        setActivity((a) => [...a, { icon: FileCode, text: `Read tab ${name}` }]);
        transcript.push(`read tab "${name}": ${c.slice(0, 2000)}`);
      }
    }

    setMessages((m) => [...m, { role: "assistant", content: lastAnswer || "Done." }]);
    setThinking(false);
    setStep(0);
    setThoughtText("");
    setActivity([]);
  };

  const STARTER_PROMPTS = [
    "Generate a Bedwars team shop.",
    "How do I teleport a player?",
    "Check my code for errors."
  ];

  return (
    <div className="flex flex-col h-full rounded-xl border border-[#2c2b2b] bg-[#141313] overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-[#2c2b2b]">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10">
          <img src={LOGO} alt="BloxdBase AI" className="h-7 w-7 rounded-md object-contain" />
        </div>
        <div>
          <div className="text-sm font-semibold">AI Assistant</div>
          <div className="text-xs text-muted-foreground">Thinks · searches · writes tabs · answers</div>
        </div>
        {thinking && <Loader2 className="h-4 w-4 animate-spin text-primary ml-auto" />}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-auto p-3 space-y-3">
        {messages.length === 0 && !thinking && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-4 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10">
              <img src={LOGO} alt="" className="h-9 w-9 rounded-lg object-contain" />
            </div>
            <div>
              <div className="text-base font-semibold">How can I help you?</div>
              <div className="mt-1 text-xs text-muted-foreground">Ask me to generate scripts, debug code, or explain specific Bloxd API functions.</div>
            </div>
            <div className="flex w-full max-w-xs flex-col gap-2">
              {STARTER_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => send(p)}
                  className="rounded-lg border border-[#2c2b2b] bg-[#1a1a1a] px-3 py-2 text-left text-xs hover:border-primary/50 hover:text-primary transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-2.5 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${m.role === "user" ? "bg-secondary" : "bg-primary/10"}`}>
              {m.role === "user" ? <User className="h-3.5 w-3.5" /> : <img src={LOGO} alt="" className="h-6 w-6 rounded object-contain" />}
            </div>
            <div className={`rounded-xl px-3 py-2 text-sm max-w-[85%] ${m.role === "user" ? "bg-[#1a1a1a]" : "bg-background border border-[#2c2b2b]"}`}>
              <ReactMarkdown className="prose prose-invert prose-sm max-w-none [&_code]:bg-secondary [&_code]:px-1 [&_code]:rounded [&_pre]:bg-[#0d1117] [&_pre]:p-2 [&_pre]:rounded-md">{m.content}</ReactMarkdown>
            </div>
          </div>
        ))}
        {thinking && (
          <div className="flex gap-2.5">
            <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/10"><img src={LOGO} alt="" className="h-6 w-6 rounded object-contain" /></div>
            <div className="rounded-xl px-3 py-2 text-sm bg-background border border-[#2c2b2b] flex-1 space-y-1.5">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking… (step {step})
              </div>
              {thoughtText && <div className="text-xs text-muted-foreground/80 italic">"{thoughtText}"</div>}
              {activity.map((act, i) => {
                const Icon = act.icon;
                return (
                  <div key={i} className="flex items-center gap-1.5 text-xs text-primary/90">
                    <Icon className="h-3 w-3" /> {act.text}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-[#2c2b2b]">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            placeholder="Ask the assistant…"
            className="resize-none min-h-[44px] max-h-32 text-sm border-[#2c2b2b] bg-[#1a1a1a] focus-visible:ring-primary"
            rows={1}
          />
          <Button size="icon" onClick={() => send(input)} disabled={thinking || !input.trim()} className="shrink-0">
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-2 text-center text-[10px] text-muted-foreground">AI can make mistakes. Verify code.</div>
      </div>
    </div>
  );
}
