# Portafolio web — Enrique Castillo Rodríguez

Portafolio personal donde presento mis proyectos de desarrollo, habilidades y
medios de contacto.

## Tecnologías

- React 19 + Vite 8
- Tailwind CSS 4
- React Router 7
- pnpm como gestor de paquetes

## Requisitos

- Node.js 22 o superior
- pnpm 10 o superior

## Scripts

| Comando        | Descripción                                   |
|----------------|-----------------------------------------------|
| `pnpm install` | Instala las dependencias                      |
| `pnpm dev`     | Servidor de desarrollo con recarga en caliente |
| `pnpm build`   | Genera la versión de producción en `dist/`    |
| `pnpm preview` | Sirve localmente el contenido de `dist/`      |
| `pnpm lint`    | Revisa el código con ESLint                   |

## Estructura

```
src/
├── components/   # Componentes reutilizables (tarjetas, modales, navegación)
├── data/         # Datos de proyectos y habilidades
├── lib/          # Estilos compartidos y utilidades
├── screens/      # Vistas: Home y Projects
├── App.jsx       # Definición de rutas
└── main.jsx      # Punto de entrada
```

## Versionado y liberación

El proyecto sigue [Semantic Versioning 2.0.0](https://semver.org/lang/es/):

- **MAJOR** (`2.0.0`): cambios incompatibles en estructura o rutas.
- **MINOR** (`1.1.0`): nuevas secciones o funcionalidades.
- **PATCH** (`1.0.1`): correcciones sin cambios de funcionalidad.

Cada versión liberada se identifica con una etiqueta de Git (`vX.Y.Z`) y sus
cambios se registran en [CHANGELOG.md](./CHANGELOG.md). Los mensajes de commit
siguen la convención [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/).

## Pruebas y compuertas

| Comando | Qué verifica |
|---------|--------------|
| `pnpm lint` | Análisis estático con ESLint |
| `pnpm test:coverage` | Pruebas unitarias (Vitest) con cobertura |
| `pnpm test:a11y` | Accesibilidad WCAG 2.2 AA con axe-core (requiere `pnpm build`) |
| `pnpm test:smoke` | Smoke test; con `BASE_URL` se ejecuta contra un entorno desplegado |
| `pnpm audit:deps` | Dependencias con vulnerabilidades altas o críticas |
| `pnpm package` | Genera el artefacto versionado con checksum SHA-256 |
| `pnpm verify:artifact` | Verifica la integridad del artefacto |

Ver [SECURITY.md](./SECURITY.md) para la política de seguridad de la liberación.

## Pipeline de liberación

El mismo flujo se implementa en GitHub Actions (`.github/workflows/release.yml`),
GitLab CI/CD (`.gitlab-ci.yml`) y Jenkins (`Jenkinsfile`):

```
build + artefacto ─┬─ compuerta de calidad (lint, pruebas unitarias)
                   ├─ compuerta de seguridad (gitleaks, pnpm audit)
                   └─ compuerta de accesibilidad (axe, WCAG 2.2 AA)
                              │
                     despliegue a staging + smoke test
                              │
       verificación de gobernanza (production exige revisor)
                              │
                   aprobación Go/No-Go (revisor requerido)
                              │
          despliegue a producción + smoke test + tag y release
                              │
                rollback (automático si falla el smoke test,
                 o manual con el workflow "Rollback de producción")
```

Reglas de liberación:

- El artefacto se construye **una sola vez** y se promueve sin recompilar;
  su checksum se verifica antes de cada despliegue.
- No se libera a producción si falla cualquier compuerta o el smoke test.
- Cada versión de producción se registra como tag `vX.Y.Z` y GitHub Release con
  su artefacto; una versión existente no puede volver a liberarse.
- El rollback restaura el artefacto exacto de una versión anterior.

### Configuración en GitHub

1. **Settings → Environments → `staging`**: secretos `VERCEL_TOKEN` y
   `VERCEL_AUTOMATION_BYPASS_SECRET`.
2. **Settings → Environments → `production`**: los mismos secretos, revisores
   requeridos (aprobación Go/No-Go), ramas permitidas `main` y `release/*`, y
   opcionalmente la variable `PRODUCTION_URL` con el dominio público.
3. **Settings → Secrets and variables → Actions → Variables**: `VERCEL_ORG_ID`
   y `VERCEL_PROJECT_ID` (de `.vercel/project.json`).

### Rollback manual

**Actions → Rollback de producción → Run workflow**, indicando la versión a
restaurar (por ejemplo `1.1.0`) y el motivo. Requiere aprobación del entorno
`production` y queda registrado en el resumen de la ejecución.
