import globals from "globals";
import js from "@eslint/js";

const moduleOptions = {
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
  },
};

export default [
  {
    files: ["site.js", "base44-client.js"],
    ...js.configs.recommended,
    languageOptions: {
      ...moduleOptions,
      globals: globals.browser,
    },
  },
  {
    files: ["vite.config.js"],
    ...js.configs.recommended,
    languageOptions: {
      ...moduleOptions,
      globals: globals.node,
    },
  },
];
