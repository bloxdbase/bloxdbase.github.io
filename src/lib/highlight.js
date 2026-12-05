// Lightweight multi-language syntax highlighter -> returns HTML string.
const KEYWORDS = [
  "const", "let", "var", "function", "return", "if", "else", "for", "while",
  "do", "switch", "case", "break", "continue", "new", "this", "typeof",
  "instanceof", "in", "of", "class", "extends", "super", "try", "catch",
  "finally", "throw", "async", "await", "yield", "import", "export", "from",
  "default", "delete", "void", "interface", "type", "enum", "as"
];
const LITERALS = ["true", "false", "null", "undefined"];

const JS_TOKEN = new RegExp(
  [
    "(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*)",
    "(`(?:\\\\[\\s\\S]|[^`\\\\])*`|\"(?:\\\\[\\s\\S]|[^\"\\\\])*\"|'(?:\\\\[\\s\\S]|[^'\\\\])*')",
    "\\b(" + KEYWORDS.join("|") + ")\\b",
    "\\b(" + LITERALS.join("|") + ")\\b",
    "\\b(\\d+\\.?\\d*)\\b",
    "\\b([A-Za-z_$][\\w$]*)\\s*(?=\\()",
    "\\b([A-Za-z_$][\\w$]*)(?=\\.\\w)"
  ].join("|"),
  "g"
);

const CSS_TOKEN = new RegExp(
  [
    "(\\/\\*[\\s\\S]*?\\*\\/)",
    "(\"[^\"\\n]*\"|'[^'\\n]*')",
    "(@[\\w-]+)",
    "(#[0-9a-fA-F]{3,8}\\b)",
    "\\b(\\d+\\.?\\d*(?:px|em|rem|%|vh|vw|vmin|vmax|ms|s|deg|fr|ch|pt)?)\\b",
    "([-\\w]+)(?=\\s*:)",
    "([.#]?[A-Za-z_][\\w-]*)(?=\\s*\\{)"
  ].join("|"),
  "g"
);

const HTML_TOKEN = new RegExp(
  [
    "(<!--[\\s\\S]*?-->)",
    "(\"[^\"\\n]*\"|'[^'\\n]*')",
    "(<\\/?[a-zA-Z][\\w-]*|\\/?>)",
    "([a-zA-Z-]+)(?==)"
  ].join("|"),
  "g"
);

const JS_CLASSES = ["tok-comment", "tok-string", "tok-keyword", "tok-literal", "tok-number", "tok-function", "tok-object"];
const CSS_CLASSES = ["tok-comment", "tok-string", "tok-keyword", "tok-literal", "tok-number", "tok-function", "tok-object"];
const HTML_CLASSES = ["tok-comment", "tok-string", "tok-keyword", "tok-function"];

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function tokenize(code, token, classes) {
  token.lastIndex = 0;
  let out = "";
  let last = 0;
  let m;
  while ((m = token.exec(code)) !== null) {
    out += escapeHtml(code.slice(last, m.index));
    let cls = "";
    for (let i = 1; i < m.length; i++) {
      if (m[i] !== undefined) {
        cls = classes[i - 1] || "";
        break;
      }
    }
    out += cls ? `<span class="${cls}">${escapeHtml(m[0])}</span>` : escapeHtml(m[0]);
    last = token.lastIndex;
  }
  out += escapeHtml(code.slice(last));
  return out;
}

export function langOf(fileName = "") {
  const ext = fileName.split(".").pop().toLowerCase();
  if (ext === "css") return "css";
  if (ext === "html" || ext === "htm") return "html";
  return "js";
}

export function highlightCode(code, lang) {
  if (lang === "css") return tokenize(code, CSS_TOKEN, CSS_CLASSES);
  if (lang === "html") return tokenize(code, HTML_TOKEN, HTML_CLASSES);
  return tokenize(code, JS_TOKEN, JS_CLASSES);
}

export function highlightJS(code) {
  return highlightCode(code, "js");
}
