import editorWorker from "../node_modules/monaco-editor/esm/vs/editor/editor.worker.js?worker";
import typescriptWorker from "../node_modules/monaco-editor/esm/vs/language/typescript/ts.worker.js?worker";
import "../node_modules/monaco-editor/min/vs/editor/editor.main.css";
import * as monaco from "../node_modules/monaco-editor/esm/vs/editor/editor.api.js";
import * as typescript from "../node_modules/monaco-editor/esm/vs/language/typescript/monaco.contribution.js";
import language from "virtual:bloxd-language";
import tsconfig from "../tsconfig.json";
import "./site.js";
import "../wtcodetextures.css";

let editor;

globalThis.MonacoEnvironment = {
  getWorker(_workerId, label) {
    return label === "typescript" || label === "javascript"
      ? new typescriptWorker()
      : new editorWorker();
  },
};

const editorHost = document.getElementById("editor");
const nameInput = /** @type {HTMLInputElement} */ (document.getElementById("script-name"));
const status = document.getElementById("status");
const list = /** @type {HTMLSelectElement} */ (document.getElementById("saved-scripts"));
const apiState = document.getElementById("api-state");
const key = "bloxdbase_world_tool_drafts";
const snippets = {
  welcome: `// Send a message when a player joins
onPlayerJoin = (playerId, fromGameReset) => {
  api.sendMessage(playerId, "Welcome!")
}`,
  timer: `// Start a round timer
let remainingSeconds = 60

const timer = setInterval(() => {
  remainingSeconds -= 1
  if (remainingSeconds <= 0) clearInterval(timer)
}, 1000)`,
};

const getDrafts = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((draft) => draft && typeof draft.id === "string" && typeof draft.name === "string" && typeof draft.code === "string")
      : [];
  } catch {
    return [];
  }
};

const show = (message, error = false) => {
  status.textContent = message;
  status.className = `message${error ? " error" : ""}`;
};

function refreshList(selectedId = "") {
  const drafts = getDrafts();
  list.replaceChildren();
  if (!drafts.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No saved drafts yet";
    list.append(option);
    list.disabled = true;
    return;
  }

  list.disabled = false;
  for (const draft of drafts) {
    const option = document.createElement("option");
    option.value = draft.id;
    option.textContent = draft.name;
    list.append(option);
  }
  if (selectedId && drafts.some((draft) => draft.id === selectedId)) list.value = selectedId;
}

function saveDraft() {
  const name = nameInput.value.trim();
  if (!name) {
    show("Enter a name for this script before saving.", true);
    nameInput.focus();
    return;
  }
  try {
    const drafts = getDrafts();
    const id = list.value || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const next = drafts.filter((draft) => draft.id !== id);
    next.unshift({ id, name, code: editor.getValue(), updated: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(next));
    refreshList(id);
    show(`Saved "${name}" on this device.`);
  } catch (error) {
    show(error.name === "QuotaExceededError" ? "Browser storage is full. Delete an old draft or download this script." : "Could not save this draft in browser storage.", true);
  }
}

function readConfigEnum(enumValues, value, fallback) {
  return enumValues[value] ?? fallback;
}

async function initialize() {
  const config = /** @type {{target?: string; module?: string; strict?: boolean; skipLibCheck?: boolean; allowSyntheticDefaultImports?: boolean}} */ (
    tsconfig.compilerOptions || {}
  );
  const declarationPaths = Object.fromEntries(
    Object.entries(language.paths || {}).map(([name, paths]) => [
      name,
      paths.map((path) => path.replace(/^\.\//, "")),
    ]),
  );
  const compilerOptions = {
    allowJs: true,
    allowNonTsExtensions: true,
    checkJs: true,
    strict: Boolean(config.strict),
    skipLibCheck: Boolean(config.skipLibCheck),
    allowSyntheticDefaultImports: Boolean(config.allowSyntheticDefaultImports),
    target: readConfigEnum(
      typescript.ScriptTarget,
      config.target,
      typescript.ScriptTarget.Latest,
    ),
    module: readConfigEnum(
      typescript.ModuleKind,
      config.module,
      typescript.ModuleKind.ESNext,
    ),
    moduleResolution: typescript.ModuleResolutionKind.NodeJs,
    noLib: false,
    baseUrl: "file:///",
    paths: declarationPaths,
  };

  for (const declaration of language.declarations || []) {
    typescript.javascriptDefaults.addExtraLib(
      declaration.content,
      `file:///${declaration.path}`,
    );
  }
  typescript.javascriptDefaults.setCompilerOptions(compilerOptions);
  typescript.javascriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: false,
    noSyntaxValidation: false,
    noSuggestionDiagnostics: false,
  });

  const apiCount = language.api?.length || 0;
  const eventCount = language.events?.length || 0;
  apiState.dataset.state = apiCount && eventCount ? "ready" : "error";
  apiState.textContent = apiCount && eventCount
    ? `${apiCount} API members · ${eventCount} event hooks from tsconfig.json`
    : "Bloxd declarations unavailable";

  const model = monaco.editor.createModel(
    `// Add your Bloxd.io world script here
onPlayerJoin = (playerId, fromGameReset) => {
  api.sendMessage(playerId, "Welcome to my world!")
}`,
    "javascript",
    monaco.Uri.parse("file:///world-script.js"),
  );
  editor = monaco.editor.create(editorHost, {
    model,
    theme: "vs-dark",
    automaticLayout: true,
    ariaLabel: "Bloxd world JavaScript editor",
    fontFamily: 'Consolas, "Courier New", monospace',
    fontSize: 14,
    lineHeight: 21,
    tabSize: 2,
    insertSpaces: true,
    minimap: { enabled: true },
    scrollBeyondLastLine: false,
    wordWrap: "off",
    suggestOnTriggerCharacters: true,
    quickSuggestions: true,
    parameterHints: { enabled: true },
    bracketPairColorization: { enabled: true },
    guides: { bracketPairs: true, indentation: true },
  });

  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, saveDraft);
  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Space, () => {
    editor.trigger("keyboard", "editor.action.triggerSuggest", {});
  });

  document.getElementById("save").addEventListener("click", saveDraft);
  document.getElementById("check").addEventListener("click", async () => {
    try {
      const getWorker = await typescript.getJavaScriptWorker();
      await getWorker(model.uri);
      const markers = monaco.editor.getModelMarkers({ resource: model.uri });
      const errors = markers.filter((marker) => marker.severity === monaco.MarkerSeverity.Error);
      if (!errors.length) {
        show(`No errors found in ${model.getLineCount()} lines of JavaScript.`);
        return;
      }
      const firstError = errors[0];
      show(`${errors.length} error${errors.length === 1 ? "" : "s"} found. Line ${firstError.startLineNumber}: ${firstError.message}`, true);
      editor.setPosition({ lineNumber: firstError.startLineNumber, column: firstError.startColumn });
      editor.focus();
    } catch (error) {
      show(error instanceof Error ? `Could not check the script: ${error.message}` : `Could not check the script: ${String(error)}`, true);
    }
  });

  document.getElementById("copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(editor.getValue());
      show("Script copied to clipboard.");
    } catch {
      show("Clipboard access failed. Select and copy the script manually.", true);
    }
  });

  document.getElementById("download").addEventListener("click", () => {
    const filename = `${(nameInput.value.trim() || "bloxdbase-script").replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "") || "bloxdbase-script"}.js`;
    const url = URL.createObjectURL(new Blob([editor.getValue()], { type: "text/javascript;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    show(`Downloaded ${filename}.`);
  });

  document.getElementById("clear").addEventListener("click", () => {
    if (editor.getValue() && !window.confirm("Clear the current editor contents?")) return;
    editor.setValue("");
    show("Editor cleared.");
    editor.focus();
  });

  document.getElementById("snippet").addEventListener("change", (event) => {
    const select = /** @type {HTMLSelectElement} */ (event.target);
    const snippet = snippets[select.value];
    if (snippet) {
      editor.setValue(snippet);
      editor.focus();
    }
    select.value = "";
  });

  document.getElementById("load").addEventListener("click", () => {
    const draft = getDrafts().find((item) => item.id === list.value);
    if (!draft) {
      show("Select a saved draft first.", true);
      return;
    }
    nameInput.value = draft.name;
    editor.setValue(draft.code);
    show(`Loaded "${draft.name}".`);
    editor.focus();
  });

  document.getElementById("delete").addEventListener("click", () => {
    const drafts = getDrafts();
    const draft = drafts.find((item) => item.id === list.value);
    if (!draft) {
      show("Select a saved draft first.", true);
      return;
    }
    if (!window.confirm(`Delete "${draft.name}" from this device?`)) return;
    try {
      localStorage.setItem(key, JSON.stringify(drafts.filter((item) => item.id !== draft.id)));
      refreshList();
      show(`Deleted "${draft.name}".`);
    } catch {
      show("Could not delete the saved draft.", true);
    }
  });

  refreshList();
  editor.focus();
}

initialize().catch((error) => {
  apiState.dataset.state = "error";
  apiState.textContent = "Editor failed to load";
  show(error.message || "Could not initialize the Visual Studio Code editor.", true);
});
