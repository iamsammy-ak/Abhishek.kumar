import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests', timeout: 90000, workers: 1,
  use: { baseURL: 'http://127.0.0.1:4174/coach-portfolio/', channel: 'chrome', headless: true, viewport: { width: 1440, height: 1000 }, launchOptions: { args: ['--enable-unsafe-swiftshader'] } },
  webServer: { command: 'node scripts/serve-preview.mjs', url: 'http://127.0.0.1:4174/coach-portfolio/', reuseExistingServer: true },
})
