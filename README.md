# Case Management — reusable UI/UX for Web, Android and iOS

A production-oriented, **open-source-only** frontend for an enterprise case-management system,
built from the _React Case Management Frontend Architecture — Open-source software stack_ blueprint.

- **Web:** React 19 · TypeScript · Vite · React Router · MUI Core · TanStack Table + Virtual · Recharts · Lucide
- **Mobile:** React Native · Expo SDK 58 · Expo Router · React Native Paper · Lucide
- **Shared:** pnpm workspaces · Turborepo · TanStack Query · Redux Toolkit · React Hook Form · Zod · OpenAPI-generated contracts
- **Quality:** Vitest · Testing Library · MSW · Playwright · axe-core · Maestro · ESLint · Prettier · Jenkins
- **Design:** shared design tokens exported to Penpot (W3C DTCG)

![Dashboard](docs/images/web-dashboard.png)

| Case workspace                      | Case detail                                     | Dark theme                        | Phone browser                             |
| ----------------------------------- | ----------------------------------------------- | --------------------------------- | ----------------------------------------- |
| ![Cases](docs/images/web-cases.png) | ![Case detail](docs/images/web-case-detail.png) | ![Dark](docs/images/web-dark.png) | ![Mobile web](docs/images/web-mobile.png) |

## Quick start

Requirements: Node.js ≥ 22.12 and pnpm 10 (`corepack enable`).

```bash
pnpm install
```

```bash
pnpm dev:web
```

Open http://localhost:5173 and sign in as **agent**, **supervisor**, **auditor** or **admin** (any password).
The web app runs against an in-browser mock backend (MSW) — no server needed.

```bash
pnpm dev:mobile
```

Starts Expo with an in-process mock backend; open on a device/emulator with a development build
(`pnpm --filter @cm/mobile android` or `ios`). Production builds are local and EAS-free:
`pnpm --filter @cm/mobile build:android:local` / `build:ios:local` (macOS).

To use a real backend, copy `apps/web/.env.example` / `apps/mobile/.env.example` and set
`*_API_MODE=http`, the API base URL and the BFF / OIDC settings.

## What is in the box

| Area            | Highlights                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web features    | Dashboard (KPIs, trends, priority/status breakdowns, attention list), case search (server-side filter/sort/page in the URL, saved views, column chooser, density, bulk assign, audited CSV export), case detail (workflow transitions, SLA countdown & breach alerts, assignment, comments/internal notes, documents upload/download, activity timeline), case creation, customer search & profile with PII masking, my work queue, SLA monitor, team workload, workflow & SLA policy view, notification centre, administration (RBAC matrix), settings (theme, language, density) |
| Mobile features | Bottom-tab navigation (dashboard, my work, search, notifications, profile), case detail with transitions, comments with encrypted offline drafts, camera/document upload, authorised download + share, customer profile, create case, biometric app lock, push-notification deep links, offline banner, pull-to-refresh, infinite lists                                                                                                                                                                                                                                            |
| Reusable UI     | 40+ components across `@cm/ui-web` and `@cm/ui-native` following one [component spec](docs/COMPONENTS.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Cross-cutting   | RBAC + resource policies, BFF/cookie (web) and OIDC+PKCE/SecureStore (mobile) adapters, RFC 9457 error normalisation with correlation IDs, live-update invalidation, i18n (English, Spanish), light/dark themes, WCAG 2.2 AA target                                                                                                                                                                                                                                                                                                                                                |

## Repository layout

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the package graph, design decisions and a
section-by-section traceability matrix from the blueprint to the code.

```
apps/web · apps/mobile
packages/{api-contracts, api-client, domain, auth-core, validation, query, state,
          design-tokens, localization, shared-utils, ui-web, ui-native, testing}
tooling/{eslint, typescript, scripts}
```

## Commands

| Command                                 | Purpose                                                                                 |
| --------------------------------------- | --------------------------------------------------------------------------------------- |
| `pnpm verify`                           | Format, package boundaries, lint, typecheck, unit/component tests, builds, licence gate |
| `pnpm e2e:web`                          | Playwright journeys on desktop, tablet and phone viewports + axe-core WCAG scans        |
| `pnpm --filter @cm/mobile e2e`          | Maestro flows (requires a running emulator/simulator build)                             |
| `pnpm --filter @cm/mobile bundle:check` | Bundles Android + iOS JavaScript with Metro                                             |
| `pnpm generate:api`                     | Regenerate TS contracts from `packages/api-contracts/openapi/*.yaml`                    |
| `pnpm governance`                       | Boundary check, licence gate, CycloneDX SBOM, dependency report                         |
| `pnpm tokens:penpot`                    | Export design tokens for Penpot                                                         |

## Open-source governance

Every resolved package (836) is scanned against [tooling/license-policy.json](tooling/license-policy.json);
see the [policy](docs/OPEN_SOURCE_POLICY.md), [dependency report](docs/DEPENDENCIES.md),
[licence inventory](docs/licenses/inventory.md) and `sbom/cyclonedx.json`. Instructions for developers
and AI coding assistants are in [AGENTS.md](AGENTS.md).

### Cost transparency

The software stack carries no licence fees. Budget separately for: hosting/CDN and the BFF/API
runtime, CI runners (Jenkins agents incl. a macOS/Xcode machine for iOS), Apple Developer Program
and Google Play registration, certificates and domains, observability, and support.

## Status

Verified in this repository: all package unit tests, web component/integration tests, web
production build, Playwright E2E with zero axe violations on desktop/tablet/phone viewports,
Metro bundling for Android and iOS (production bundles exclude the mock backend), licence gate and SBOM.

Not yet verified (needs infrastructure outside this repo): running the native app on physical
devices or simulators, the Maestro flows, push delivery, and integration with the real Spring Boot
API, BFF and identity provider (the contracts and adapters are in place).

## Further reading

[Architecture](docs/ARCHITECTURE.md) · [Components](docs/COMPONENTS.md) · [Design system & Penpot](docs/DESIGN_SYSTEM.md) · [Security](docs/SECURITY.md) · [Open-source policy](docs/OPEN_SOURCE_POLICY.md)
