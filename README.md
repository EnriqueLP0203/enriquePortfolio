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

El flujo de liberación (build, pruebas, staging, aprobación Go/No-Go, producción
y rollback) se documenta en la sección de pipelines conforme se incorpora.
