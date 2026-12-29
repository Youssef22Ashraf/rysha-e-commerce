import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTypescript from "eslint-config-next/typescript"
import prettier from "eslint-config-prettier/flat"

/** The parts of Next.js that do not know about the language in the address. */
const useOurOwn = [
  { name: "next/link", message: "Use components/link. It keeps visitors in their language." },
  {
    name: "next/navigation",
    importNames: ["usePathname"],
    message: "Use usePage from lib/use-locale. It gives the page without its language.",
  },
]

/** Each layer may only import from the layers below it: app, features, components, lib, core. */
const layer = (folder, forbidden, message) => ({
  files: [`${folder}/**/*.{ts,tsx}`],
  ignores: ["components/link.tsx", "lib/use-locale.ts"],
  rules: {
    "no-restricted-imports": [
      "error",
      { paths: useOurOwn, patterns: forbidden.length > 0 ? [{ group: forbidden, message }] : [] },
    ],
  },
})

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  layer("app", []),
  layer("features", ["@/app/**"], "Features cannot import pages."),
  layer("components", ["@/app/**", "@/features/**"], "Shared components cannot import pages or features."),
  layer(
    "lib",
    ["@/app/**", "@/features/**", "@/components/**"],
    "Helpers cannot import pages, features or components.",
  ),
  layer(
    "core",
    ["@/app/**", "@/features/**", "@/components/**", "@/lib/**", "react", "react-dom", "next", "next/**"],
    "Shop rules stay free of pages and framework code, so they are easy to test.",
  ),
  prettier,
  globalIgnores([".next/**", "next-env.d.ts", "coverage/**", "playwright-report/**", "test-results/**"]),
])
