import { defineConfig } from '@playwright/test'

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'

export default defineConfig({
  testDir: './tests/e2e',
  reporter: 'list',
  use: {
    baseURL,
    trace: 'off',
    ignoreHTTPSErrors: true, // Caddy's local CA when testing the Docker stack
    launchOptions: { executablePath: '/usr/bin/google-chrome' },
  },
  webServer: [
    { command: 'python3 -m http.server 5510 --directory ../site', url: 'http://localhost:5510/', reuseExistingServer: true },
    // Second dev server with GA enabled (own distDir so it can run beside :3000).
    { command: 'next dev -p 3001', env: { NEXT_PUBLIC_GA_ID: 'G-TEST', NEXT_DIST_DIR: '.next-ga' }, url: 'http://localhost:3001/', reuseExistingServer: true, timeout: 180_000 },
  ],
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
})
