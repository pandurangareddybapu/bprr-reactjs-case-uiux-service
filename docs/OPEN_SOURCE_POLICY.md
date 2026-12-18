# Mandatory open-source software policy

This policy is copied verbatim from the architecture blueprint (§14) and is enforced
in code review, in AI coding-assistant instructions (`AGENTS.md`, `CLAUDE.md`) and by CI
(`pnpm licenses:check`, `pnpm sbom`).

1. Use open-source software for all frontend frameworks, component libraries, state management, routing, forms, testing and design tools.
2. Prefer OSI-approved licences; prefer MIT or Apache-2.0 where practical.
3. Do not add commercial-only UI components, paid data-grid features, proprietary design tools or paid hosted services as required dependencies.
4. Use MUI Core only; do not rely on MUI X Pro/Premium features.
5. Use TanStack Table + TanStack Virtual for advanced web data tables.
6. Use React Native Paper for mobile UI and Penpot for UI/UX design.
7. Expo EAS cloud services must remain optional; support local/self-hosted builds.
8. Before adding a dependency, report its exact package name, version, purpose, licence, transitive dependencies and any commercial limitations.
9. Generate and review a software bill of materials (SBOM) and licence inventory.
10. Reject packages with unknown, source-available-only, incompatible or commercially restricted licences unless explicitly approved.
11. Do not claim that the entire dependency tree is open source until the exact resolved versions and transitive dependencies have been scanned.
12. Keep software licence costs separate from hosting, app-store, hardware, certificate, support and operational expenses.
13. Pin compatible stable versions and verify React, React Native, Expo SDK, Node.js and package peer dependencies before installation; re-scan SBOMs and licences whenever resolved dependencies change.

## How the repository enforces it

| Policy item | Mechanism                                                                                                                                                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1–6         | Stack choices (below); ESLint/boundary rules block DOM/MUI in native code and vice versa. No `@mui/x-*`, AG Grid, or paid kits are installed.                                                                                      |
| 7           | `apps/mobile` builds with `expo prebuild` + Gradle/Xcode (`build:android:local`, `build:ios:local`); no `eas.json` is required. Push uses native FCM/APNs device tokens, not a hosted push service.                                |
| 8           | `pnpm deps:report` → [DEPENDENCIES.md](DEPENDENCIES.md). New dependencies must update this report in the same PR.                                                                                                                  |
| 9           | `pnpm sbom` → `sbom/cyclonedx.json` (CycloneDX 1.5); `pnpm licenses:check` → [licenses/inventory.md](licenses/inventory.md). Both run in the Jenkins pipeline and are archived.                                                    |
| 10          | `tooling/license-policy.json`: allow-list, review-list (needs a written approval), deny-list. Unknown licences fail the build.                                                                                                     |
| 11          | The scan covers **every resolved package** (836 at the time of writing), not just direct dependencies.                                                                                                                             |
| 12          | See _Cost transparency_ in the README.                                                                                                                                                                                             |
| 13          | Exact versions pinned in `package.json` + `pnpm-lock.yaml`; React 19.3.0 / React Native 0.88.2 aligned with Expo SDK 58's `bundledNativeModules.json`; TypeScript 6.0 chosen because `typescript-eslint` does not yet support 7.x. |

## Current exceptions (review-class licences, approved)

| Package                              | Licence   | Where                        | Rationale                                                      |
| ------------------------------------ | --------- | ---------------------------- | -------------------------------------------------------------- |
| `axe-core`, `@axe-core/playwright`   | MPL-2.0   | Tests only                   | Unmodified test engine; MPL file-level copyleft not triggered. |
| `lightningcss` (+ platform binaries) | MPL-2.0   | Vite / Expo build toolchain  | Unmodified build tool; not shipped in app bundles.             |
| `caniuse-lite`                       | CC-BY-4.0 | Build tooling (Browserslist) | Data only; attribution in `NOTICE`.                            |

This is a technical inventory, not legal advice. Have the organisation's open-source
office approve MPL/CC licences before release.
