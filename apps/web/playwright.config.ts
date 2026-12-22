import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  timeout: 20_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:8765',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: '../../.venv/bin/python ../api/serve.py',
    url: 'http://127.0.0.1:8765/api/v1/health',
    reuseExistingServer: !process.env.CI,
  },
})
