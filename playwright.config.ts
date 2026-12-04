import { defineConfig, devices } from '@playwright/test';

/** E2E tests against the built Pages output (vite preview). Run `bun run build` first. */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4173/faktorisieren/', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /@mobile/ },
  ],
  webServer: {
    command: 'bun run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173/faktorisieren/',
    reuseExistingServer: !process.env.CI,
  },
});
