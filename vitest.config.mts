import { configDefaults, defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./tests/setup.ts"],
    // e2e/ holds Playwright specs, run separately via `npm run test:a11y`.
    exclude: [...configDefaults.exclude, "e2e/**"],
    // Tests share one Postgres database and reset it between cases, so test
    // files must not run concurrently against it.
    fileParallelism: false,
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
