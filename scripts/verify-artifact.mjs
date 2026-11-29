// Verifica la integridad de un artefacto antes de desplegarlo.
// Uso: node scripts/verify-artifact.mjs artifacts/portfolio-vX.Y.Z+abc1234.tar.gz
//
// Falla (código 1) si el archivo .sha256 no existe o si el checksum no coincide,
// es decir, si el artefacto fue modificado después de construirse.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'

const findLatestArtifact = () => {
  const dir = 'artifacts'
  if (!existsSync(dir)) return undefined
  const file = readdirSync(dir).find((name) => name.endsWith('.tar.gz'))
  return file ? join(dir, file) : undefined
}

const artifactPath = process.argv[2] || findLatestArtifact()

if (!artifactPath || !existsSync(artifactPath)) {
  console.error('No se encontró el artefacto a verificar.')
  process.exit(1)
}

const checksumPath = `${artifactPath}.sha256`
if (!existsSync(checksumPath)) {
  console.error(`No existe el archivo de checksum ${checksumPath}.`)
  process.exit(1)
}

const [expected] = readFileSync(checksumPath, 'utf-8').trim().split(/\s+/)
const actual = createHash('sha256').update(readFileSync(artifactPath)).digest('hex')

if (actual !== expected) {
  console.error(`Checksum inválido para ${basename(artifactPath)}`)
  console.error(`  esperado: ${expected}`)
  console.error(`  obtenido: ${actual}`)
  process.exit(1)
}

console.log(`Integridad verificada: ${basename(artifactPath)} (SHA-256 ${actual})`)
