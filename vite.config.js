import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import base44 from "@base44/vite-plugin";
import { defineConfig } from "vite";
import ts from "typescript";

const pages = [
  "index",
  "texture-packs",
  "mods",
  "schematics",
  "world-tools",
  "updates",
  "signin",
  "signup",
  "privacy",
  "terms",
];

function getName(node) {
  if (!node.name) return "";
  if (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) return node.name.text;
  return "";
}

function getDescription(node) {
  return (node.jsDoc || [])
    .map((doc) => typeof doc.comment === "string" ? doc.comment : "")
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildBloxdLanguage() {
  const tsconfig = JSON.parse(readFileSync(resolve(process.cwd(), "tsconfig.json"), "utf8"));
  const declarationPath = tsconfig.compilerOptions?.paths?.["@bloxd"]?.[0];
  if (!declarationPath) {
    throw new Error('tsconfig.json must map "@bloxd" to its declaration file.');
  }
  const declarations = resolve(process.cwd(), declarationPath);
  const globals = resolve(process.cwd(), "node_modules/@bloxd/globals.d.ts");
  const apiSource = ts.createSourceFile(declarations, readFileSync(declarations, "utf8"), ts.ScriptTarget.Latest, true);
  const globalsSource = ts.createSourceFile(globals, readFileSync(globals, "utf8"), ts.ScriptTarget.Latest, true);
  const api = [];
  const events = [];

  function collectApi(node) {
    if (ts.isInterfaceDeclaration(node) && node.name.text === "GameApi") {
      for (const member of node.members) {
        if (!ts.isMethodSignature(member) && !ts.isPropertySignature(member)) continue;
        const name = getName(member);
        if (!name) continue;
        api.push({
          name,
          kind: ts.isMethodSignature(member) ? "method" : "property",
          signature: member.getText(apiSource).replace(/\s+/g, " ").trim(),
          description: getDescription(member),
        });
      }
    }
    ts.forEachChild(node, collectApi);
  }

  function collectEvents(node) {
    if (ts.isVariableDeclaration(node)) {
      const name = getName(node);
      if (name && (name === "tick" || name === "playerCommand" || /^on[A-Z]/.test(name))) {
        events.push({
          name,
          kind: "event",
          signature: node.type?.getText(globalsSource).replace(/\s+/g, " ").trim() || "function",
          description: getDescription(node),
        });
      }
    }
    ts.forEachChild(node, collectEvents);
  }

  collectApi(apiSource);
  collectEvents(globalsSource);
  return { api, events };
}

function bloxdLanguagePlugin() {
  const virtualId = "virtual:bloxd-language";
  const resolvedId = `\0${virtualId}`;
  let language;
  return {
    name: "bloxd-language-completions",
    resolveId(id) {
      return id === virtualId ? resolvedId : null;
    },
    load(id) {
      if (id !== resolvedId) return null;
      language ||= buildBloxdLanguage();
      return `export default ${JSON.stringify(language)};`;
    },
  };
}

export default defineConfig({
  plugins: [
    bloxdLanguagePlugin(),
    base44({
      legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === "true",
      hmrNotifier: true,
      navigationNotifier: true,
      analyticsTracker: true,
      visualEditAgent: true,
    }),
  ],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((page) => [page, resolve(process.cwd(), `${page}.html`)])),
    },
  },
});
