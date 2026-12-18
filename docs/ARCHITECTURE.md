# Architecture

Implementation of the _React Case Management Frontend Architecture — Open-source software stack
for Web, Android and iOS_ blueprint. Two independently buildable applications share
contracts, logic and tokens through a governed pnpm + Turborepo monorepo.

```
case-management-frontend/
├── apps/
│   ├── web/          React 19 + Vite 8 + React Router 8 + MUI Core 9   (browser)
│   └── mobile/       React Native 0.88 + Expo SDK 58 + Expo Router      (Android / iOS)
├── packages/
│   ├── api-contracts/   OpenAPI 3.1 spec + generated TS DTOs (openapi-typescript)
│   ├── api-client/      transport/{web,native}, errors/, endpoints/, query-keys/, live/
│   ├── domain/          workflow, SLA, priority, search criteria — pure functions
│   ├── auth-core/       roles, permissions, resource policies, session/adapter contracts, PKCE
│   ├── validation/      Zod schemas (forms + untrusted URL/API input)
│   ├── query/           TanStack Query options, hooks, mutations, central invalidation
│   ├── state/           Redux Toolkit slices for client-only state + persistence allow-list
│   ├── design-tokens/   colour, type, spacing, radius, elevation, breakpoints, focus, themes
│   ├── localization/    typed translator (en, es), Intl formatters, React binding
│   ├── shared-utils/    masking, redaction, debounce, ids, query strings
│   ├── ui-web/          MUI Core + TanStack Table/Virtual + Recharts + Lucide components
│   ├── ui-native/       React Native Paper + Lucide components
│   └── testing/         fixtures, factories, in-memory backend, MSW handlers
└── tooling/             eslint, typescript, scripts (boundaries, licences, SBOM, Penpot export)
```

## Dependency graph (enforced)

```
apps/web ──► ui-web ─┐                 apps/mobile ──► ui-native ─┐
    │                ├──► design-tokens, localization, domain ◄───┤
    └──► query ──► api-client ──► api-contracts                   │
           │           └──► validation ──► domain ──► shared-utils │
           └──► state, auth-core ◄─────────────────────────────────┘
```

`pnpm check:boundaries` fails on platform leaks, deep imports, undeclared `@cm/*` imports,
imports from `apps/` and cycles; ESLint (`tooling/eslint`) enforces the same per file and
blocks cross-feature deep imports.

## Traceability: blueprint → implementation

| Blueprint section                   | Where it is implemented                                                                                                                                                                                                                                                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| §1 Two apps, one monorepo           | `apps/web`, `apps/mobile`, `pnpm-workspace.yaml`, `turbo.json`                                                                                                                                                                                                                                         |
| §2 Open-source selection            | `docs/DEPENDENCIES.md`, `tooling/license-policy.json`                                                                                                                                                                                                                                                  |
| §2 MUI licensing rule               | Only `@mui/material`; tables use `@tanstack/react-table` + `@tanstack/react-virtual` (`ui-web/src/data/DataTable.tsx`)                                                                                                                                                                                 |
| §3 Licensing & cost policy          | `docs/OPEN_SOURCE_POLICY.md`, README _Cost transparency_                                                                                                                                                                                                                                               |
| §4 Target architecture & boundaries | Package layout above; `tooling/scripts/check-boundaries.mjs`                                                                                                                                                                                                                                           |
| §5 Web feature layout               | `apps/web/src/{app/{providers,router,layouts,store,bootstrap},features/*,components,styles}`                                                                                                                                                                                                           |
| §5 Feature layout                   | e.g. `features/cases/{components,hooks,pages,utils,tests,index.ts}`                                                                                                                                                                                                                                    |
| §5 Mobile feature layout            | `apps/mobile/{app,src/{features,components,navigation,platform,services}},app.config.ts`                                                                                                                                                                                                               |
| §6 Code reuse                       | Shared: contracts, domain, validation, query, tokens, i18n, auth helpers. Separate: `ui-web` vs `ui-native`, React Router vs Expo Router                                                                                                                                                               |
| §7 Component layers                 | Primitives (`ToneBadge`, fields), patterns (`SearchBar`, `FilterBar`, `FormSection`, `EmptyState`, `ConfirmDialog`), data (`DataTable`, `ColumnChooser`, pagination, card fallback), business (`CustomerSummary`, `ActivityTimeline`, `AssignmentPanel`, status indicators) — see `docs/COMPONENTS.md` |
| §7 Design tokens                    | `packages/design-tokens/src/{color,typography,spacing,breakpoints,elevation,semantic,themes/{light,dark}}.ts`; mapped to MUI (`ui-web/src/theme`) and Paper (`ui-native/src/theme`); CSS variables (`--cm-*`)                                                                                          |
| §8 State ownership                  | Server → TanStack Query (`packages/query`); client → Redux (`packages/state`); forms → RHF + Zod; web filters → URL (`features/cases/hooks/useCaseSearch.ts`); mobile → Expo Router                                                                                                                    |
| §8 API package                      | `packages/api-client/src/{transport/{webTransport,nativeTransport}.ts,errors,endpoints,query-keys}`; generated contracts in `packages/api-contracts`                                                                                                                                                   |
| §8 Untrusted input                  | Zod validation of `/me`, session, RFC 9457 problems and URL params                                                                                                                                                                                                                                     |
| §9 Web auth (BFF)                   | `createWebTransport` (cookie + CSRF, no bearer), `apps/web/src/app/providers/AuthProvider.tsx`, session-expired dialog                                                                                                                                                                                 |
| §9 Mobile auth                      | `apps/mobile/src/services/auth.ts` (system browser OIDC + PKCE, SecureStore, rotation, revocation); biometric gate is local only                                                                                                                                                                       |
| §9 Security checklist               | PII masking (`MaskedValue`, backend masking in mock), `redact()` for logs, CSP/HSTS in `deploy/web/nginx.conf`, CSV-injection guard, open-redirect guard, no secrets in bundles                                                                                                                        |
| §10 Responsive                      | `AppShell` (permanent → collapsible → drawer), `DataTable` (table ≥ 600 px, cards below), Recharts responsive containers                                                                                                                                                                               |
| §10 Performance                     | Lazy feature routes, vendor chunks, virtualised tables, FlatList, debounced search, `keepPreviousData`, bounded cache time                                                                                                                                                                             |
| §10 Accessibility                   | Skip link, landmarks, `aria-sort`, labelled fields, announced errors, text + shape for status, chart data tables, contrast tests on tokens, axe-core E2E, RN accessibility props                                                                                                                       |
| §11 Testing                         | Vitest (all packages), RTL (`ui-web`, `apps/web`), MSW at the HTTP boundary, Playwright + axe (`apps/web/e2e`), Maestro (`apps/mobile/maestro`)                                                                                                                                                        |
| §12 Delivery                        | `Jenkinsfile`, `deploy/web/{nginx.conf,Dockerfile}`, local Android/iOS build scripts                                                                                                                                                                                                                   |
| §13 Roadmap                         | All eight phases are represented; see README _Status_                                                                                                                                                                                                                                                  |
| §14 Governance prompt               | `AGENTS.md`, `CLAUDE.md`, `docs/OPEN_SOURCE_POLICY.md`                                                                                                                                                                                                                                                 |

## Key decisions

- **Version set.** Expo SDK 58 pins React 19.3.0 and React Native 0.88.2; the web app uses the same React to keep one copy in the hoisted workspace. TypeScript 6.0 (typescript-eslint supports < 6.1). MSW 2.15 and TanStack Table 8.21 are the latest stable lines of their established APIs; MSW 3 / Table 9 are tracked upgrades.
- **Shared packages are consumed as TypeScript source** (`exports` → `src/index.ts`). Vite and Metro compile them, so there is no package build step and no version skew.
- **One mock backend everywhere.** `@cm/testing` implements an in-memory backend (paging, filtering, sorting, RBAC, resource policies, PII masking, optimistic locking, SLA, uploads, audited CSV export). MSW serves it to Vitest (`msw/node`), the web dev server (service worker) and React Native (in-process `getResponse`). Production builds statically drop it (verified for both web and iOS bundles).
- **Router-agnostic UI kit.** `ui-web` receives the router's link via `LinkProvider`, so it has no React Router dependency.
- **Auth state vs. user data.** Redux holds only the auth _status_; the user profile is server state (`/me`) in TanStack Query.

## Real-time updates

`LiveUpdates` (`api-client/src/live`) abstracts SSE (`createSseLiveUpdates`) or an in-process emitter (mock).
`useLiveInvalidation` maps each event to the minimal cache invalidation (`query/src/live.ts`). Notifications
poll only as a slow fallback (2 min).

## Mobile specifics

| Capability     | Implementation                                                                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Navigation     | Expo Router: bottom tabs (dashboard, my work, search, notifications, profile) + stack (case, customer, new case); `Stack.Protected` auth guard |
| Deep links     | `casemanagement://cases/<id>`; universal/app links via `UNIVERSAL_LINK_DOMAIN`; notification taps route to the case                            |
| Secure storage | `expo-secure-store` (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`), `allowBackup: false`                                                                   |
| Biometrics     | `BiometricGate` hides content and requires local auth after backgrounding                                                                      |
| Offline        | NetInfo → TanStack `onlineManager` + offline banner; comment drafts encrypted in SecureStore, 72 h retention, cleared on send/sign-out         |
| Files          | Camera (`expo-image-picker`), documents (`expo-document-picker`), authorised download + share sheet, cache file deleted afterwards             |
| Push           | Native FCM/APNs device token (`getDevicePushTokenAsync`) — no hosted push dependency                                                           |
