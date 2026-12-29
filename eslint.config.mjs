import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTypescript from "eslint-config-next/typescript"
import prettier from "eslint-config-prettier/flat"

/** Each layer may only import from the layers below it: app, features, components, core. */
const layer = (folder, forbidden, message) => ({
  files: [`${folder}/**/*.{ts,tsx}`],
  rules: { "no-restricted-imports": ["error", { patterns: [{ group: forbidden, message }] }] },
})

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  layer("features", ["@/app/**"], "Features cannot import pages."),
  layer("components", ["@/app/**", "@/features/**"], "Shared components cannot import pages or features."),
  layer(
    "core",
    ["@/app/**", "@/features/**", "@/components/**", "react", "react-dom", "next", "next/**"],
    "Shop rules stay free of pages and framework code, so they are easy to test.",
  ),
  prettier,
  globalIgnores([".next/**", "next-env.d.ts", "coverage/**", "playwright-report/**", "test-results/**"]),
])
