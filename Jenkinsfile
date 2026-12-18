// Self-hosted CI/CD (Jenkins, MIT). No paid hosted build services are required:
// web is static assets; Android/iOS are built locally with `expo prebuild` + Gradle/Xcode.
// Secrets (signing keys, store credentials) come from the Jenkins credentials store only.
pipeline {
  agent { label 'linux-node22' }
  options { timestamps(); timeout(time: 60, unit: 'MINUTES'); disableConcurrentBuilds(abortPrevious: true) }
  environment {
    CI = 'true'
    TURBO_TELEMETRY_DISABLED = '1'
    EXPO_NO_TELEMETRY = '1'
    PNPM_HOME = "${WORKSPACE}/.pnpm"
  }
  stages {
    stage('Install (frozen lockfile)') {
      steps {
        sh 'corepack enable && corepack prepare pnpm@10.28.0 --activate'
        sh 'pnpm install --frozen-lockfile'
      }
    }
    stage('Static checks') {
      parallel {
        stage('Format') { steps { sh 'pnpm format:check' } }
        stage('Boundaries') { steps { sh 'pnpm check:boundaries' } }
        stage('Lint') { steps { sh 'pnpm lint' } }
        stage('Typecheck') { steps { sh 'pnpm typecheck' } }
      }
    }
    stage('Licence & SBOM') {
      steps {
        sh 'pnpm licenses:check'
        sh 'pnpm sbom'
        sh 'pnpm audit --prod --audit-level=high || true' // reported, triaged by security review
      }
      post { always { archiveArtifacts artifacts: 'sbom/cyclonedx.json,docs/licenses/inventory.*', fingerprint: true } }
    }
    stage('Unit & component tests') {
      steps { sh 'pnpm test' }
    }
    stage('Build') {
      parallel {
        stage('Web') {
          steps { sh 'VITE_API_MODE=http pnpm --filter @cm/web build' }
          post { success { archiveArtifacts artifacts: 'apps/web/dist/**', fingerprint: true } }
        }
        stage('Mobile JS bundles') {
          steps { sh 'EXPO_PUBLIC_API_MODE=http pnpm --filter @cm/mobile bundle:check' }
        }
      }
    }
    stage('Web E2E + accessibility') {
      steps {
        sh 'pnpm --filter @cm/web exec playwright install --with-deps chromium'
        sh 'pnpm e2e:web'
      }
      post { always { junit allowEmptyResults: true, testResults: 'apps/web/test-results/junit.xml' } }
    }
    stage('Android release (local Gradle)') {
      when { anyOf { branch 'main'; buildingTag() } }
      agent { label 'android-sdk' }
      steps {
        withCredentials([file(credentialsId: 'android-upload-keystore', variable: 'KEYSTORE'), string(credentialsId: 'android-keystore-password', variable: 'KEYSTORE_PASSWORD')]) {
          sh 'pnpm install --frozen-lockfile && EXPO_PUBLIC_API_MODE=http pnpm --filter @cm/mobile build:android:local'
        }
      }
      post { success { archiveArtifacts artifacts: 'apps/mobile/android/app/build/outputs/bundle/release/*.aab' } }
    }
    stage('iOS release (macOS agent)') {
      when { anyOf { branch 'main'; buildingTag() } }
      agent { label 'macos-xcode' }
      steps {
        sh 'pnpm install --frozen-lockfile && EXPO_PUBLIC_API_MODE=http pnpm --filter @cm/mobile build:ios:local'
      }
    }
  }
}
