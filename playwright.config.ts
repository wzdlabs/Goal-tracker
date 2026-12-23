import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  timeout: 30000,
  workers: 3,
  use: { baseURL: 'http://127.0.0.1:4198', reducedMotion: 'reduce', actionTimeout: 5000 },
  webServer: {
    command: 'npm exec -- vite preview --host 127.0.0.1 --port 4198 --strictPort',
    url: 'http://127.0.0.1:4198',
  },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1440, height: 940 } } },
    {
      name: 'tablet',
      use: {
        browserName: 'webkit',
        viewport: { width: 768, height: 1024 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: 'phone',
      use: {
        browserName: 'webkit',
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
  ],
})
