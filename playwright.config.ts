import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.e2e.ts',
  use: {
    baseURL: 'http://127.0.0.1:4327',
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'node node_modules/vite/bin/vite.js preview --port 4327 --host 127.0.0.1 --strictPort',
    url: 'http://127.0.0.1:4327',
    timeout: 15000,
    reuseExistingServer: !process.env.CI,
  },
})
