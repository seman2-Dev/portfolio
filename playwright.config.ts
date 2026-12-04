import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);
const softwareGl = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
// UI-logic projects run with WebGL disabled. Software-rendered WebGL saturates the CPU in CI/sandboxes
// and starves navigation, which made routing tests time out for reasons unrelated to the app.
// WebGL itself is covered by the dedicated, serial "desktop-webgl" project (webgl.spec.ts).
const noGl = ["--disable-3d-apis"];

/**
 * Runs against a production build (`npm run build` first). Chromium only: that is
 * the browser available in CI/sandbox. SwiftShader gives software WebGL, so 3D
 * code paths execute, but frame rates here say nothing about real devices.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0, // no retries: a flaky test is a bug to investigate, not to hide
  reporter: [["list"]],
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure", launchOptions: { args: noGl } },
  projects: [
    // WebGL DISABLED (UI logic). `testIgnore` keeps the WebGL specs out; switcher-layout is a viewport sweep and runs once.
    { name: "desktop", testIgnore: /webgl\.spec/, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "tablet", testIgnore: [/webgl\.spec/, /switcher-layout\.spec/], use: { ...devices["Desktop Chrome"], viewport: { width: 820, height: 1180 }, hasTouch: true } },
    { name: "mobile", testIgnore: [/webgl\.spec/, /switcher-layout\.spec/], use: { ...devices["Pixel 7"], browserName: "chromium" } },
    // WebGL ENABLED (software rendering). Only webgl.spec runs here. Run via `npm run test:e2e:webgl` (one worker).
    { name: "desktop-webgl", testMatch: /webgl\.spec/, fullyParallel: false, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, launchOptions: { args: softwareGl } } },
    { name: "tablet-webgl", testMatch: /webgl\.spec/, fullyParallel: false, use: { ...devices["Desktop Chrome"], viewport: { width: 820, height: 1180 }, hasTouch: true, launchOptions: { args: softwareGl } } },
    { name: "mobile-webgl", testMatch: /webgl\.spec/, fullyParallel: false, use: { ...devices["Pixel 7"], browserName: "chromium", launchOptions: { args: softwareGl } } },
  ],
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}/developer`,
    reuseExistingServer: false, // never test a stale build left running on the port
    timeout: 60_000,
  },
});
