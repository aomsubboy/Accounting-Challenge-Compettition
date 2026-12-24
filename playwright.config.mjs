import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.mjs',
  timeout: 90000,
  use: { viewport: { width: 1366, height: 850 }, reducedMotion: 'reduce', locale: 'th-TH' },
})
