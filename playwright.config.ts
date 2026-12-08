import { defineConfig } from '@playwright/test';

// Runs against the production build in real Google Chrome (channel: 'chrome').
export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173/',
    channel: 'chrome',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/',
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    // iPad Pro 11" portrait (the real exam is on iPad); touch enabled
    { name: 'ipad-portrait', use: { viewport: { width: 834, height: 1194 }, hasTouch: true, deviceScaleFactor: 2 } },
    { name: 'ipad-landscape', use: { viewport: { width: 1194, height: 834 }, hasTouch: true, deviceScaleFactor: 2 } },
  ],
});
