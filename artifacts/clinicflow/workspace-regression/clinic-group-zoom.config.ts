import { defineConfig } from "@playwright/test";
// Native tab-zoom evidence for the Add Clinic Group reference. No device preset: a persistent
// context with a real window (viewport:null) cannot take the Desktop Chrome deviceScaleFactor.
export default defineConfig({
  testDir: "./tests", testMatch: "clinic-group-reference.spec.ts", grep: /native Chromium 200%/, workers: 1, retries: 0,
  timeout: 90000, expect: { timeout: 10000 }, reporter: "list",
  outputDir: "../generated-artifacts/clinic-group-reference/zoom-results",
  use: { baseURL: "http://127.0.0.1:43720", navigationTimeout: 60000 },
  webServer: { command: "pnpm --dir .. exec vite --config workspace-regression/vite.config.ts",
    url: "http://127.0.0.1:43720/?mode=resource&resource=clinics", timeout: 120000, reuseExistingServer: false },
});
