# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto sigue [Semantic Versioning 2.0.0](https://semver.org/lang/es/).

## [Unreleased]

### Added
- Pruebas unitarias con Vitest y reporte de cobertura (compuerta de calidad).
- Smoke tests y pruebas de accesibilidad WCAG 2.2 AA con Playwright y axe-core.
- Política de seguridad (`SECURITY.md`), detección de secretos con gitleaks,
  auditoría de dependencias y cabeceras HTTP de seguridad.
- Artefacto versionado e inmutable con checksum SHA-256 y `version.json`.
- Pipeline de liberación en GitHub Actions con staging, aprobación Go/No-Go,
  producción, registro de releases y rollback automático y manual.
- Regla de reescritura para que las rutas de la SPA funcionen al acceder directamente.

## [1.0.0] - 2026-11-29

Primera versión formal del portafolio. Se toma como línea base para el flujo de
liberación trazable (caso U4-T3-C04).

### Added
- Página de inicio con presentación, proyectos destacados, habilidades y contacto.
- Vista `/projects` con todos los proyectos, banner y galería de capturas.
- Módulo de habilidades (`SkillsShowcase`) con categorías y animación de transición.
- Modales para proyectos sin vista previa o sin repositorio público.
- Navegación con `react-router-dom` y estilos con Tailwind CSS 4.

[Unreleased]: https://github.com/EnriqueLP0203/enriquePortfolio/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/EnriqueLP0203/enriquePortfolio/releases/tag/v1.0.0
