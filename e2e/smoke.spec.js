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

  test('no hay errores de JavaScript ni recursos propios rotos', async ({ page, baseURL }) => {
    const pageErrors = []
    const brokenResources = []
    const origin = new URL(baseURL).origin

    page.on('pageerror', (error) => pageErrors.push(error.message))
    page.on('response', (response) => {
      if (response.url().startsWith(origin) && response.status() >= 400) {
        brokenResources.push(`${response.status()} ${response.url()}`)
      }
    })

    await page.goto('/')
    await page.waitForLoadState('networkidle')

    expect(pageErrors).toEqual([])
    expect(brokenResources).toEqual([])
  })
})
