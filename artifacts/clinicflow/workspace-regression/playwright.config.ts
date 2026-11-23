import { defineConfig, devices } from "@playwright/test";
import { resolve } from "node:path";

export default defineConfig({
  testDir: "./tests",
  globalSetup: "./evidence-setup.mjs",
  // Independent runs must not delete each other's traces during Playwright startup.
  // The default still discovers every workspace spec; projects only isolate artifacts.
  projects: [
    { name: "workspace", testIgnore: ["role-layouts-auth.spec.ts", "qr-validation.spec.ts", "schedule-persistence.spec.ts", "doctor-context.spec.ts", "users-administration.spec.ts", "compact-ui.spec.ts", "tab-presentation.spec.ts", "clinic-group-reference.spec.ts"], outputDir: "./test-results/workspace" },
    { name: "role-layouts-auth", testMatch: "role-layouts-auth.spec.ts", outputDir: resolve("generated-artifacts/role-layouts-auth/results") },
    { name: "tab-presentation", testMatch: "tab-presentation.spec.ts", outputDir: resolve("generated-artifacts/tabs/results") },
    { name: "clinic-group-reference", testMatch: "clinic-group-reference.spec.ts", outputDir: resolve("generated-artifacts/clinic-group-reference/results") },
    { name: "compact-ui", testMatch: "compact-ui.spec.ts", outputDir: resolve("generated-artifacts/compact-ui/results") },
    { name: "doctor-context", testMatch: "doctor-context.spec.ts", outputDir: "./test-results/doctor-context" },
    { name: "users-administration", testMatch: "users-administration.spec.ts", outputDir: "./test-results/users-administration" },
  ],
  timeout: 60000,
  expect: { timeout: 8500 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://127.0.0.1:43720",
    // Bound cold Vite compilation separately from assertion polling; no retries.
    navigationTimeout: 60000,
    actionTimeout: 15000,
    launchOptions: { executablePath: "/repl/tools/bin/chromium", args: ["--no-sandbox"] },
    trace: "retain-on-failure",
  },
  webServer: {
    command: process.env.ROLE_LAYOUTS_AUTH==="1" ? "node ../../../scripts/schedule-persistence-server.mjs" : "pnpm --dir .. exec vite --config workspace-regression/vite.config.ts",
    url: "http://127.0.0.1:43720/?mode=resource&resource=clinics",
    reuseExistingServer: false,
    timeout: 120000,
  },
});