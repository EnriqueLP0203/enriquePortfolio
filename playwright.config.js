import { defineConfig, devices } from '@playwright/test'

// Sin BASE_URL se prueba la versión compilada localmente (pnpm build + pnpm preview).
// Con BASE_URL se prueba un entorno desplegado (staging o producción) como smoke test.
const baseURL = process.env.BASE_URL || 'http://localhost:4173'
const useLocalServer = !process.env.BASE_URL
const useVercelBypass = !!process.env.VERCEL_AUTOMATION_BYPASS_SECRET

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.js',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/e2e-junit.xml' }],
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Cookie de acceso a staging protegido (ver e2e/global-setup.js).
    storageState: useVercelBypass ? 'test-results/.auth/vercel-bypass.json' : undefined,
    // Evita que Vercel inyecte su barra de herramientas en los previews durante las pruebas.
    extraHTTPHeaders: useLocalServer ? undefined : { 'x-vercel-skip-toolbar': '1' },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: useLocalServer
    ? {
        command: 'pnpm preview --port 4173 --strictPort',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      }
    : undefined,
})
