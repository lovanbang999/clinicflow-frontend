import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Dependencies point one way: app -> layouts -> features -> shared code.
const restrictImports = (files, patterns) => ({
  files,
  rules: { "no-restricted-imports": ["error", { patterns }] },
});

const APP_LAYERS = {
  group: ["@/app/**", "@/layouts/**"],
  message: "Features and shared code must not depend on routes or layouts.",
};

const FEATURE_PAGES = {
  group: ["@/features/*/pages/**"],
  message: "Feature pages are entry points for routes in src/app only.",
};

const architectureRules = [
  restrictImports(
    ["src/{components,hooks,lib,types}/**/*.{ts,tsx}"],
    [
      APP_LAYERS,
      { group: ["@/features/**"], message: "Shared code must not depend on a feature." },
    ],
  ),
  restrictImports(["src/features/**/*.{ts,tsx}"], [APP_LAYERS, FEATURE_PAGES]),
  restrictImports(
    ["src/features/*/api/**/*.{ts,tsx}"],
    [
      APP_LAYERS,
      {
        group: ["components", "hooks", "pages", "store"].flatMap((folder) => [
          `@/features/*/${folder}/**`,
          `../${folder}/**`,
        ]),
        message: "The API layer must not depend on UI or state.",
      },
    ],
  ),
  restrictImports(["src/layouts/**/*.{ts,tsx}"], [
    { group: ["@/app/**"], message: "Layouts must not depend on routes." },
    FEATURE_PAGES,
  ]),
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...architectureRules,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
