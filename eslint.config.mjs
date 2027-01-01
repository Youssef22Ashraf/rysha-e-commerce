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

/**
 * Each layer may only import from the layers below it: app, features, then components and server, then lib, then core.
 */
const layer = (files, forbidden, message) => ({
  files: files.map((folder) => `${folder}.{ts,tsx}`),
  ignores: ["components/link.tsx", "lib/use-locale.ts"],
  rules: {
    "no-restricted-imports": [
      "error",
      { paths: useOurOwn, patterns: forbidden.length > 0 ? [{ group: forbidden, message }] : [] },
    ],
  },
})

const no = (selector, message) => ({ selector, message })
const on = (...names) => Object.fromEntries(names.map((name) => [`@typescript-eslint/${name}`, "error"]))

/** Mistakes that the type check does not see, and that cost money or show one customer the data of another. */
const top = ":matches(Program, ExportNamedDeclaration) > VariableDeclaration"
const backendMistakes = [
  no(`${top}[kind='let']`, "All visitors would share it."),
  no(
    `${top} > VariableDeclarator > NewExpression[callee.name=/^(Map|Set)$/]`,
    "All visitors would share it.",
  ),
  no(
    "MemberExpression[object.name='z'][property.name=/^(object|looseObject|coerce)$/]",
    "Use strictObject, so an extra field is an error.",
  ),
  no("CallExpression[callee.property.name='select'][arguments.length=0]", "Name the columns."),
  no(
    "CallExpression[callee.property.name='slice'][callee.object.callee.property.name='toISOString']",
    "Use dayOf. It gives the day in Cairo.",
  ),
  no(
    "TemplateElement[value.raw=/current_date|now\\(\\)::date/i]",
    "This is the day of the database and not of Cairo.",
  ),
  no("TaggedTemplateExpression[tag.name='sql'][typeArguments]", "Nobody checks this type. Use mapWith."),
]
const onlyTheGateCatches = no(
  "TryStatement, CallExpression[callee.property.name='catch']",
  "Only the gate catches errors. Elsewhere a caught error would save half of a change.",
)

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  layer(["app/**/*"], ["@/server/**"], "Pages ask the queries of a feature."),
  layer(["app/api/**/*"], []),
  layer(
    ["features/**/*"],
    ["@/app/**", "@/server/**"],
    "Features cannot import pages, and only actions.ts and queries.ts can ask the server.",
  ),
  layer(["features/**/actions", "features/**/queries"], ["@/app/**"], "Features cannot import pages."),
  layer(
    ["components/**/*"],
    ["@/app/**", "@/features/**", "@/server/**"],
    "Shared components cannot import pages, features or the server.",
  ),
  layer(
    ["lib/**/*"],
    ["@/app/**", "@/features/**", "@/components/**", "@/server/**"],
    "Helpers cannot import pages, features, components or the server.",
  ),
  layer(
    ["server/**/*"],
    ["@/app/**", "@/features/**", "@/components/**", "**/db/client"],
    "The server knows no pages, and only the gate and the sign-in have the database itself.",
  ),
  layer(
    ["server/gate", "server/auth/*", "server/db/*"],
    ["@/app/**", "@/features/**", "@/components/**"],
    "The server knows no pages.",
  ),
  layer(
    ["core/**/*"],
    [
      ...["@/app/**", "@/features/**", "@/components/**", "@/server/**", "@/lib/**"],
      ...["react", "react-dom", "next", "next/**"],
    ],
    "Shop rules stay free of pages and framework code, so they are easy to test.",
  ),
  {
    files: ["server/**/*.ts", "features/**/actions.ts", "features/**/queries.ts"],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      eqeqeq: "error",
      ...on("no-explicit-any", "no-misused-promises", "await-thenable", "only-throw-error"),
      ...on("no-unsafe-assignment", "no-unsafe-argument", "no-unsafe-call", "no-unsafe-member-access"),
      ...on("no-unsafe-return", "no-unsafe-type-assertion"),
      // A forgotten `await` inside a transaction would change something after its end.
      "@typescript-eslint/no-floating-promises": ["error", { checkThenables: true, ignoreVoid: false }],
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: true },
      ],
      "no-restricted-syntax": ["error", onlyTheGateCatches, ...backendMistakes],
    },
  },
  {
    files: ["server/gate.ts", "server/log.ts", "server/db/strict.ts"],
    rules: { "no-restricted-syntax": ["error", ...backendMistakes] },
  },
  // The computer has many more settings than ours, so more than the known names is fine here.
  { files: ["server/env.ts"], rules: { "no-restricted-syntax": "off" } },
  prettier,
  globalIgnores([".next/**", "next-env.d.ts", "coverage/**", "playwright-report/**", "test-results/**"]),
])
