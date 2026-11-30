// ════════════════════════════════════════════════════════════════════════════
// PILOTO DOCUMENTADO (NO EJECUTADO) — Jenkins legado
// Caso U4-T3-C04 · Comparación de plataformas de liberación
//
// Mismo flujo que GitHub Actions (.github/workflows/release.yml) y GitLab CI/CD
// (.gitlab-ci.yml): build único → compuertas → staging → Go/No-Go → producción,
// con rollback restaurando el artefacto archivado de un build anterior.
//
// Requisitos del servidor Jenkins (instalación y mantenimiento propios):
//   Plugins: Pipeline, Docker Pipeline, Credentials Binding, Pipeline Utility
//            Steps (readJSON), Copy Artifact, JUnit, Timestamper, Workspace
//            Cleanup, Git.
//   Agente con Docker disponible.
//   Credenciales (Manage Jenkins → Credentials, tipo "Secret text"):
//            vercel-token, vercel-bypass, vercel-org-id, vercel-project-id
//   Credencial "git-push" (usuario + token) para crear el tag de la versión.
//   Grupo/usuario "release-approvers" autorizado para la decisión Go/No-Go.
// ════════════════════════════════════════════════════════════════════════════

pipeline {
  agent {
    docker {
      image 'mcr.microsoft.com/playwright:v1.65.1-noble'
      args '-u root'
    }
  }

  parameters {
    string(name: 'ROLLBACK_BUILD', defaultValue: '',
           description: 'Número de build cuyo artefacto se restaurará en producción. Vacío = liberación normal.')
  }

  options {
    timestamps()
    disableConcurrentBuilds()
    timeout(time: 30, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '30', artifactNumToKeepStr: '30'))
  }

  environment {
    PNPM_VERSION   = '10'
    PRODUCTION_URL = 'https://portfolio-release-lab.vercel.app'
  }

  stages {
    stage('Preparar') {
      steps {
        sh '''
          npm install -g "pnpm@${PNPM_VERSION}"
          pnpm install --frozen-lockfile
        '''
      }
    }

    // ─────────────────────────────── 1. BUILD ───────────────────────────────
    stage('Build y artefacto') {
      when { expression { !params.ROLLBACK_BUILD } }
      steps {
        sh 'pnpm build && pnpm package'
        script {
          def manifest = readJSON file: 'artifacts/manifest.json'
          env.VERSION  = manifest.version
          env.ARTIFACT = manifest.artifact
          currentBuild.description = "v${env.VERSION}"
        }
        archiveArtifacts artifacts: 'artifacts/**', fingerprint: true
      }
    }

    // ─────────────────────────── 2. COMPUERTAS ──────────────────────────────
    stage('Compuertas') {
      when { expression { !params.ROLLBACK_BUILD } }
      parallel {
        stage('Calidad') {
          steps { sh 'pnpm lint && pnpm test:coverage' }
        }
        stage('Seguridad: dependencias') {
          steps { sh 'pnpm audit:deps' }
        }
        stage('Seguridad: secretos') {
          agent {
            docker {
              image 'zricethezav/gitleaks:v8.24.3'
              args '--entrypoint='
              reuseNode true
            }
          }
          steps {
            sh 'gitleaks git --config .gitleaks.toml --redact --verbose .'
          }
        }
      }
    }

    stage('Accesibilidad (WCAG 2.2 AA)') {
      when { expression { !params.ROLLBACK_BUILD } }
      steps {
        sh '''
          pnpm verify:artifact "artifacts/${ARTIFACT}"
          rm -rf dist && mkdir -p dist
          tar -xzf "artifacts/${ARTIFACT}" -C dist
          pnpm test:a11y
        '''
      }
    }

    // ─────────────────────────── 3. STAGING ─────────────────────────────────
    stage('Staging') {
      when { expression { !params.ROLLBACK_BUILD } }
      steps {
        withCredentials([
          string(credentialsId: 'vercel-token',      variable: 'VERCEL_TOKEN'),
          string(credentialsId: 'vercel-bypass',     variable: 'VERCEL_AUTOMATION_BYPASS_SECRET'),
          string(credentialsId: 'vercel-org-id',     variable: 'VERCEL_ORG_ID'),
          string(credentialsId: 'vercel-project-id', variable: 'VERCEL_PROJECT_ID')
        ]) {
          sh '''
            bash scripts/deploy-vercel.sh "artifacts/${ARTIFACT}" staging
            BASE_URL="$(cat deploy-url.txt)" EXPECTED_VERSION="${VERSION}" pnpm test:smoke
          '''
        }
      }
    }

    // ─────────────────────── 4. GO/NO-GO Y PRODUCCIÓN ───────────────────────
    stage('Go/No-Go') {
      when {
        allOf {
          expression { !params.ROLLBACK_BUILD }
          anyOf { branch 'main'; branch 'release/*' }
        }
      }
      steps {
        timeout(time: 24, unit: 'HOURS') {
          script {
            env.APROBADO_POR = input(
              message: "¿Liberar v${env.VERSION} a producción?",
              ok: 'Go',
              submitter: 'release-approvers',
              submitterParameter: 'APROBADO_POR'
            )
          }
        }
        echo "Decisión Go registrada por ${env.APROBADO_POR}"
      }
    }

    stage('Producción') {
      when {
        allOf {
          expression { !params.ROLLBACK_BUILD }
          anyOf { branch 'main'; branch 'release/*' }
        }
      }
      steps {
        sh '''
          if [ -n "$(git ls-remote --tags origin "refs/tags/v${VERSION}")" ]; then
            echo "ERROR: la versión v${VERSION} ya fue liberada. Incrementa la versión (SemVer)."
            exit 1
          fi
        '''
        withCredentials([
          string(credentialsId: 'vercel-token',      variable: 'VERCEL_TOKEN'),
          string(credentialsId: 'vercel-bypass',     variable: 'VERCEL_AUTOMATION_BYPASS_SECRET'),
          string(credentialsId: 'vercel-org-id',     variable: 'VERCEL_ORG_ID'),
          string(credentialsId: 'vercel-project-id', variable: 'VERCEL_PROJECT_ID')
        ]) {
          sh '''
            bash scripts/deploy-vercel.sh "artifacts/${ARTIFACT}" production
            BASE_URL="$(cat deploy-url.txt)" EXPECTED_VERSION="${VERSION}" pnpm test:smoke
            BASE_URL="${PRODUCTION_URL}" EXPECTED_VERSION="${VERSION}" VERCEL_AUTOMATION_BYPASS_SECRET="" pnpm test:smoke
          '''
        }
        withCredentials([usernamePassword(credentialsId: 'git-push',
                                          usernameVariable: 'GIT_USER', passwordVariable: 'GIT_TOKEN')]) {
          sh '''
            git tag -a "v${VERSION}" -m "Liberación v${VERSION} (Jenkins #${BUILD_NUMBER}, aprobada por ${APROBADO_POR})"
            git push "https://${GIT_USER}:${GIT_TOKEN}@github.com/EnriqueLP0203/enriquePortfolio.git" "v${VERSION}"
          '''
        }
      }
    }

    // ─────────────────────────── 5. ROLLBACK ────────────────────────────────
    // Se ejecuta con "Build with Parameters" indicando ROLLBACK_BUILD.
    // Restaura el artefacto archivado (no recompila) y exige aprobación.
    stage('Rollback') {
      when { expression { params.ROLLBACK_BUILD } }
      steps {
        copyArtifacts projectName: env.JOB_NAME,
                      selector: specific(params.ROLLBACK_BUILD),
                      filter: 'artifacts/**'
        script {
          def manifest = readJSON file: 'artifacts/manifest.json'
          env.VERSION  = manifest.version
          env.ARTIFACT = manifest.artifact
          env.APROBADO_POR = input(
            message: "¿Restaurar v${env.VERSION} (build #${params.ROLLBACK_BUILD}) en producción?",
            ok: 'Go rollback',
            submitter: 'release-approvers',
            submitterParameter: 'APROBADO_POR'
          )
          currentBuild.description = "Rollback a v${env.VERSION} por ${env.APROBADO_POR}"
        }
        withCredentials([
          string(credentialsId: 'vercel-token',      variable: 'VERCEL_TOKEN'),
          string(credentialsId: 'vercel-bypass',     variable: 'VERCEL_AUTOMATION_BYPASS_SECRET'),
          string(credentialsId: 'vercel-org-id',     variable: 'VERCEL_ORG_ID'),
          string(credentialsId: 'vercel-project-id', variable: 'VERCEL_PROJECT_ID')
        ]) {
          sh '''
            bash scripts/deploy-vercel.sh "artifacts/${ARTIFACT}" production
            BASE_URL="$(cat deploy-url.txt)" EXPECTED_VERSION="${VERSION}" pnpm test:smoke
          '''
        }
      }
    }
  }

  post {
    always {
      junit allowEmptyResults: true, testResults: 'test-results/*.xml'
      archiveArtifacts allowEmptyArchive: true, artifacts: 'playwright-report/**, coverage/**'
      cleanWs()
    }
  }
}
