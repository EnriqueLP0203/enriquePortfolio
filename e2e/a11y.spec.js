import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Compuerta de accesibilidad: WCAG 2.2 nivel AA.
// Bloquea la liberación si hay violaciones de impacto crítico o grave.
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const BLOCKING_IMPACTS = ['critical', 'serious']
const ROUTES = ['/', '/projects']

test.describe('accesibilidad', { tag: '@a11y' }, () => {
  for (const route of ROUTES) {
    test(`${route} no tiene violaciones WCAG 2.2 AA críticas o graves`, async ({ page }, testInfo) => {
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      // Espera a que terminen las animaciones de entrada para evaluar el estado final.
      await page.waitForTimeout(3000)

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()

      await testInfo.attach(`axe${route.replace(/\//g, '_') || '_home'}.json`, {
        body: JSON.stringify(results.violations, null, 2),
        contentType: 'application/json',
      })

      const blocking = results.violations
        .filter((violation) => BLOCKING_IMPACTS.includes(violation.impact))
        .map(
          (violation) =>
            `${violation.id} [${violation.impact}] ${violation.help} — ${violation.nodes.length} elemento(s)`,
        )

      expect(blocking, 'Violaciones de accesibilidad que bloquean la liberación').toEqual([])
    })
  }

  test('el idioma declarado coincide con el contenido (WCAG 3.1.1)', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  })
})
