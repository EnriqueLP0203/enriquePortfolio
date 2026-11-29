// Empaqueta la versión compilada (dist/) como un artefacto versionado e inmutable.
//
// Genera en artifacts/:
//   portfolio-v<versión>+<commit>.tar.gz          artefacto desplegable
//   portfolio-v<versión>+<commit>.tar.gz.sha256   checksum SHA-256
//   manifest.json                                 metadatos de trazabilidad
//
// El mismo artefacto (mismo checksum) se promueve de staging a producción;
// nunca se vuelve a compilar entre entornos.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const distDir = join(root, 'dist')
const outDir = join(root, 'artifacts')

if (!existsSync(join(distDir, 'index.html'))) {
  console.error('No existe dist/index.html. Ejecuta "pnpm build" antes de empaquetar.')
  process.exit(1)
}

const { name, version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf-8'))

const gitCommit = () => {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf-8' }).trim()
  } catch {
    return 'unknown'
  }
}

// Variables que exponen GitHub Actions, GitLab CI y Jenkins respectivamente.
const env = process.env
const commit = env.GITHUB_SHA || env.CI_COMMIT_SHA || env.GIT_COMMIT || gitCommit()
const shortCommit = commit.slice(0, 7)
const platform = env.GITHUB_ACTIONS
  ? 'github-actions'
  : env.GITLAB_CI
    ? 'gitlab-ci'
    : env.JENKINS_URL
      ? 'jenkins'
      : 'local'
const buildId = env.GITHUB_RUN_ID || env.CI_PIPELINE_ID || env.BUILD_NUMBER || 'local'

const buildInfo = {
  name,
  version,
  commit,
  platform,
  buildId,
  builtAt: new Date().toISOString(),
}

// version.json se publica con el sitio: permite comprobar qué versión está
// desplegada en cada entorno (smoke test y verificación de rollback).
writeFileSync(join(distDir, 'version.json'), JSON.stringify(buildInfo, null, 2) + '\n')

mkdirSync(outDir, { recursive: true })
const fileName = `portfolio-v${version}+${shortCommit}.tar.gz`
const artifactPath = join(outDir, fileName)

// El artefacto incluye dist/ y vercel.json (cabeceras y reglas de enrutamiento).
// Se usan rutas relativas para que funcione igual con el tar de Windows y de Linux.
execFileSync(
  'tar',
  ['-czf', join('artifacts', fileName), '-C', 'dist', '.', '-C', '..', 'vercel.json'],
  { stdio: 'inherit', cwd: root },
)

const sha256 = createHash('sha256').update(readFileSync(artifactPath)).digest('hex')
writeFileSync(`${artifactPath}.sha256`, `${sha256}  ${fileName}\n`)

const manifest = {
  ...buildInfo,
  artifact: fileName,
  sha256,
  sizeBytes: statSync(artifactPath).size,
}
writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')

console.log(`Artefacto: artifacts/${fileName}`)
console.log(`SHA-256:   ${sha256}`)
console.log(`Versión:   ${version} (commit ${shortCommit}, ${platform} #${buildId})`)
