import { defineConfig } from '@playwright/test'

// Deliberately omit webServer and any authentication state. A missing or
// inaccessible public deployment must fail instead of falling back to localhost.
const baseURL = process.env.MARKFLIP_LIVE_URL
if (!baseURL || new URL(baseURL).protocol !== 'https:') {
  throw Error('Set MARKFLIP_LIVE_URL to the public HTTPS address of the inspector.')
}

export default defineConfig({
  testDir: './e2e',
  testMatch: ['workflow.spec.ts', 'public-evidence.spec.ts'],
  workers: 1,
  timeout: 60000,
  expect: { timeout: 20000 },
  use: {
    baseURL,
    viewport: { width: 1320, height: 900 },
    storageState: { cookies: [], origins: [] },
    serviceWorkers: 'block',
    trace: 'off',
  },
})
