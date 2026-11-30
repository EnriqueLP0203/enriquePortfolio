import { expect, test } from '@playwright/test'

// Smoke tests: verificaciones rápidas de que una versión publicada funciona.
// Se ejecutan después de cada despliegue a staging y a producción.
test.describe('smoke', { tag: '@smoke' }, () => {
  test('la página de inicio responde y muestra el contenido principal', async ({ page }) => {
    const response = await page.goto('/')

    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: /Enrique Castillo/i })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible()
  })

  test('la ruta /projects responde al acceder directamente', async ({ page }) => {
    const response = await page.goto('/projects')

    expect(response?.status()).toBe(200)
    await expect(page.getByText('CODING PROJECTS')).toBeVisible()
  })

  test('la navegación de inicio a proyectos funciona', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'View All Projects' }).click()

    await expect(page).toHaveURL(/\/projects$/)
    await expect(page.getByText('CODING PROJECTS')).toBeVisible()
  })

  test('responde con las cabeceras de seguridad requeridas', async ({ page }) => {
    const response = await page.goto('/')
    const headers = await response.allHeaders()

    expect(headers['content-security-policy']).toContain("default-src 'self'")
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['x-frame-options']).toBe('DENY')
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
  })

  test('no hay errores de JavaScript, recursos rotos ni bloqueos de CSP', async ({ page, baseURL }) => {
    const pageErrors = []
    const brokenResources = []
    const cspViolations = []
    const origin = new URL(baseURL).origin

    page.on('pageerror', (error) => pageErrors.push(error.message))
    page.on('console', (message) => {
      if (message.text().includes('Content Security Policy')) cspViolations.push(message.text())
    })
    page.on('response', (response) => {
      if (response.url().startsWith(origin) && response.status() >= 400) {
        brokenResources.push(`${response.status()} ${response.url()}`)
      }
    })

    await page.goto('/')
    await page.waitForLoadState('networkidle')

    expect(pageErrors).toEqual([])
    expect(brokenResources).toEqual([])
    expect(cspViolations).toEqual([])
  })

  test('publica la versión esperada', async ({ page }) => {
    // Solo aplica en entornos desplegados, donde el pipeline indica la versión.
    test.skip(!process.env.EXPECTED_VERSION, 'EXPECTED_VERSION no definida')

    const response = await page.request.get('/version.json')
    expect(response.ok()).toBe(true)

    const buildInfo = await response.json()
    expect(buildInfo.version).toBe(process.env.EXPECTED_VERSION)
  })
})
