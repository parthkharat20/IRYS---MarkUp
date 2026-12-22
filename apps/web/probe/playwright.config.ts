import { defineConfig } from '@playwright/test'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  testDir: './e2e',
  timeout: 45000,
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4179', viewport: { width: 1320, height: 900 } },
  webServer: {
    command:
      'npm exec --offline -- vite preview --config probe/vite.config.ts --host 127.0.0.1 --port 4179 --strictPort',
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: false,
  },
})
