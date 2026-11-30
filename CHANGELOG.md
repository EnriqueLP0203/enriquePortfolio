# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto sigue [Semantic Versioning 2.0.0](https://semver.org/lang/es/).

## [Unreleased]

## [1.1.1] - 2026-11-29

### Added
- Verificación automática de gobernanza: el pipeline de liberación y el de
  rollback fallan si el entorno `production` no exige la aprobación de un
  revisor (decisión Go/No-Go).

### Fixed
- Incidente de gobernanza en la liberación 1.1.0: llegó a producción sin
  aprobación Go/No-Go porque la regla de revisores requeridos del entorno
  `production` no estaba guardada. Se configuró la regla y se agregó el control
  automático anterior para evitar que se repita.

## [1.1.0] - 2026-11-29

Primera versión liberada mediante el pipeline trazable: build único, compuertas
de calidad, seguridad y accesibilidad, staging con smoke test y aprobación
Go/No-Go antes de producción.

### Added
- Pruebas unitarias con Vitest y reporte de cobertura (compuerta de calidad).
- Smoke tests y pruebas de accesibilidad WCAG 2.2 AA con Playwright y axe-core.
- Política de seguridad (`SECURITY.md`), detección de secretos con gitleaks,
  auditoría de dependencias y cabeceras HTTP de seguridad.
- Artefacto versionado e inmutable con checksum SHA-256 y `version.json`.
- Pipeline de liberación en GitHub Actions con staging, aprobación Go/No-Go,
  producción, registro de releases y rollback automático y manual.
- Regla de reescritura para que las rutas de la SPA funcionen al acceder directamente.

### Fixed
- Variable sin uso en `SkillsShowcase` detectada por ESLint (compuerta de calidad).
- Idioma de la página declarado como español y título descriptivo (WCAG 3.1.1 y 2.4.2).
- Nombre accesible en el botón de regreso de `/projects` (WCAG 4.1.2).
- Contraste de las etiquetas de tecnologías de 2.7:1 a más de 4.5:1 (WCAG 1.4.3).

### Security
- Actualización de dependencias de build con 24 vulnerabilidades conocidas
  (13 altas, 9 moderadas, 2 bajas) detectadas por `pnpm audit`.
- Cabeceras HTTP de seguridad (CSP, HSTS, `X-Frame-Options`, `nosniff`,
  `Referrer-Policy`, `Permissions-Policy`).

## [1.0.0] - 2026-11-29

Primera versión formal del portafolio. Se toma como línea base para el flujo de
liberación trazable (caso U4-T3-C04).

### Added
- Página de inicio con presentación, proyectos destacados, habilidades y contacto.
- Vista `/projects` con todos los proyectos, banner y galería de capturas.
- Módulo de habilidades (`SkillsShowcase`) con categorías y animación de transición.
- Modales para proyectos sin vista previa o sin repositorio público.
- Navegación con `react-router-dom` y estilos con Tailwind CSS 4.

[Unreleased]: https://github.com/EnriqueLP0203/enriquePortfolio/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/EnriqueLP0203/enriquePortfolio/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/EnriqueLP0203/enriquePortfolio/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/EnriqueLP0203/enriquePortfolio/releases/tag/v1.0.0
