// Lightweight static problem detection for Bloxd.io scripts (no LLM needed).
export function checkProblems(code) {
  const problems = [];
  const openers = { "{": "}", "[": "]", "(": ")" };
  const closers = { "}": "{", "]": "[", ")": "(" };
  const stack = [];
  let line = 1;
  let i = 0;

  while (i < code.length) {
    const c = code[i];
    const two = code.slice(i, i + 2);
    if (c === "\n") { line++; i++; continue; }
    if (two === "//") { while (i < code.length && code[i] !== "\n") i++; continue; }
    if (two === "/*") {
      i += 2;
      while (i < code.length && code.slice(i, i + 2) !== "*/") { if (code[i] === "\n") line++; i++; }
      i += 2; continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      const quote = c;
      i++;
      while (i < code.length && code[i] !== quote) {
        if (code[i] === "\\") i++;
        if (code[i] === "\n") line++;
        i++;
      }
      i++; continue;
    }
    if (openers[c]) stack.push({ closer: openers[c], line });
    else if (closers[c]) {
      const top = stack.pop();
      if (!top || top.closer !== c) {
        problems.push({ line, severity: "error", message: `Unexpected "${c}" — no matching opening bracket.` });
      }
    }
    i++;
  }
  stack.forEach((s) => problems.push({ line: s.line, severity: "error", message: `"${s.closer}" expected — the bracket opened here is never closed.` }));

  try {
    new Function(code);
  } catch (e) {
    problems.push({ line: 0, severity: "error", message: "Syntax: " + e.message });
  }
  return problems;
}
