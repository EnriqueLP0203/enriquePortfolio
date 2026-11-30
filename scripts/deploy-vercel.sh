#!/usr/bin/env bash
# Despliega un artefacto ya construido en Vercel (staging o producción).
#
# Uso: bash scripts/deploy-vercel.sh <artefacto.tar.gz> <staging|production>
#
# Lo usan los tres pipelines (GitHub Actions, GitLab CI/CD y Jenkins), de modo
# que el procedimiento de despliegue es idéntico en todas las plataformas:
#   1. verifica el checksum del artefacto (inmutabilidad);
#   2. lo extrae en un directorio temporal, sin volver a compilar;
#   3. lo publica con la CLI de Vercel (preview = staging, --prod = producción);
#   4. escribe la URL resultante en deploy-url.txt y en la salida estándar.
#
# Variables requeridas (secretos de la plataforma de CI):
#   VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID
set -euo pipefail

ARTIFACT="${1:?Uso: deploy-vercel.sh <artefacto.tar.gz> <staging|production>}"
TARGET="${2:?Indica el entorno: staging o production}"
VERCEL_CLI_VERSION="${VERCEL_CLI_VERSION:-68.0.0}"

: "${VERCEL_TOKEN:?Falta el secreto VERCEL_TOKEN}"
: "${VERCEL_ORG_ID:?Falta la variable VERCEL_ORG_ID}"
: "${VERCEL_PROJECT_ID:?Falta la variable VERCEL_PROJECT_ID}"
export VERCEL_ORG_ID VERCEL_PROJECT_ID

case "$TARGET" in
  staging) PROD_FLAG=() ;;
  production) PROD_FLAG=(--prod) ;;
  *) echo "Entorno no válido: $TARGET (usa staging o production)" >&2; exit 1 ;;
esac

node scripts/verify-artifact.mjs "$ARTIFACT" >&2

SITE_DIR="$(mktemp -d)"
trap 'rm -rf "$SITE_DIR"' EXIT
tar -xzf "$ARTIFACT" -C "$SITE_DIR"

echo "Desplegando $(basename "$ARTIFACT") en $TARGET..." >&2
URL="$(npx --yes "vercel@${VERCEL_CLI_VERSION}" deploy "$SITE_DIR" \
  --yes --token "$VERCEL_TOKEN" "${PROD_FLAG[@]}")"

echo "$URL" > deploy-url.txt
echo "$URL"
