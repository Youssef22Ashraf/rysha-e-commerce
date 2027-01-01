import { defineConfig } from "vitest/config"

const alias = {
  "@": import.meta.dirname,
  // Next.js stops browser code that asks for a file of the server. Here is no browser.
  "server-only": `${import.meta.dirname}/tests/nothing.ts`,
}

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: "rules",
          include: ["{core,features,components,lib}/**/*.test.ts", "tests/*.test.ts"],
        },
      },
      {
        resolve: { alias },
        test: {
          name: "database",
          include: ["tests/database/*.test.ts"],
          setupFiles: ["tests/database/setup.ts"],
          // All of them use the same test database, one after the other.
          fileParallelism: false,
          testTimeout: 20_000,
        },
      },
    ],
    coverage: {
      include: ["core/**/*.ts"],
      thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 },
    },
  },
})
