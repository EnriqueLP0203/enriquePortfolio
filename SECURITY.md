# Política de seguridad de la liberación

Este documento define los controles de seguridad que se aplican antes de liberar
una versión del portafolio. Se basa en OWASP ASVS 5.0 y en las buenas prácticas
de entrega continua.

## Compuertas de seguridad

Una versión **no se libera** si alguna de estas compuertas falla:

| Compuerta | Herramienta | Criterio de bloqueo |
|-----------|-------------|---------------------|
| Dependencias vulnerables | `pnpm audit` | Cualquier vulnerabilidad de severidad **alta** o **crítica** |
| Secretos expuestos | gitleaks | Cualquier secreto detectado en el código o el historial |
| Cabeceras HTTP de seguridad | Smoke test (Playwright) | Falta de CSP, `nosniff`, `X-Frame-Options` o `Referrer-Policy` |

Las vulnerabilidades en herramientas de build también bloquean: se ejecutan
dentro del pipeline, que tiene acceso a los secretos de despliegue.

### Ejecución local

```bash
pnpm audit:deps                 # dependencias (alta/crítica)
gitleaks git --config .gitleaks.toml .   # secretos en el historial
pnpm build && pnpm test:smoke   # incluye la revisión de cabeceras
```

## Manejo de secretos

- Los secretos (tokens de despliegue, identificadores de proyecto) **nunca** se
  guardan en el repositorio. Solo se registran en el almacén de secretos de cada
  plataforma (GitHub Environments, GitLab CI/CD Variables, Jenkins Credentials).
- Cada secreto se limita al entorno que lo necesita (staging o producción) y
  se marca como protegido y enmascarado en los registros.
- Se usan tokens con el mínimo privilegio y con fecha de expiración.
- Los tokens se rotan cada 90 días o de inmediato si se sospecha una fuga.

## Cabeceras HTTP

Definidas en `vercel.json` y reutilizadas por `vite preview` en las pruebas:

- `Content-Security-Policy`: solo recursos propios y Google Fonts; sin scripts
  en línea, sin `object`, sin incrustación en marcos de terceros.
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`: deshabilita cámara, micrófono, geolocalización y pagos.
- `Strict-Transport-Security`: fuerza HTTPS durante dos años.

## Riesgos aceptados

Todo riesgo que se acepte para liberar debe registrarse en `CHANGELOG.md`, en la
versión correspondiente, indicando: descripción, severidad, responsable que lo
acepta, justificación y fecha límite de corrección.

## Reporte de vulnerabilidades

Si encuentras una vulnerabilidad, escribe a enriquelopez3242@gmail.com con el
detalle y los pasos para reproducirla. No abras un issue público.
