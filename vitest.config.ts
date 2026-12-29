import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { alias: { "@": import.meta.dirname } },
  test: {
    include: ["{core,features,components,lib}/**/*.test.ts", "tests/*.test.ts"],
    coverage: {
      include: ["core/**/*.ts"],
      thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 },
    },
  },
})
