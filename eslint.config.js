import js from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

/** @type {import('eslint').Linter.FlatConfig[]} */
export default [
  ...tseslint.configs.recommended,
  js.configs.recommended,
  eslintConfigPrettier,
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/build/**",
      "**/reference/**",
      "**/integratewise-complete/**",
      "**/iw-continuity-bridge/**",
      "*.config.js",
      "*.config.ts",
      "*.md",
    ],
  },
];
