import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

// The plugin, not native resolve.tsconfigPaths: tests are excluded from
// tsconfig.json, so aliases must come from tsconfig.vitest.json.
export default defineConfig({
  plugins: [tsconfigPaths({ projects: ["./tsconfig.vitest.json"] })],
  test: {
    environment: "node",
    exclude: ["node_modules", "dist"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
