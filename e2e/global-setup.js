import { request } from '@playwright/test'

// Los despliegues de staging en Vercel están protegidos (Vercel Authentication).
// Si el pipeline proporciona el secreto de "Protection Bypass for Automation",
// se obtiene una cookie de acceso solo para el dominio desplegado y se guarda
// como estado de sesión. Así el secreto no viaja a dominios de terceros.
export default async function globalSetup(config) {
  const secret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
  const { baseURL, storageState } = config.projects[0].use

  if (!secret || typeof storageState !== 'string') return

  const context = await request.newContext({
    baseURL,
    extraHTTPHeaders: {
      'x-vercel-protection-bypass': secret,
      'x-vercel-set-bypass-cookie': 'true',
    },
  })

  const response = await context.get('/')
  if (!response.ok()) {
    throw new Error(`No se pudo acceder al despliegue protegido: HTTP ${response.status()}`)
  }

  await context.storageState({ path: storageState })
  await context.dispose()
}
