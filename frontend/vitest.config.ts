import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Day maths and sunTimes are checked in the users' zone, DST included; CI runs in UTC.
process.env.TZ = "Europe/Warsaw";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    exclude: ["node_modules", ".next", "e2e"],
  },
});
