# Instructions for developers and AI coding assistants

Read `docs/ARCHITECTURE.md` before changing code. The rules below are mandatory.

## Mandatory open-source software policy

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

After any dependency change run `pnpm governance` (boundaries, licence gate, SBOM, dependency report) and commit the regenerated reports.

## Architecture rules

- Two apps (`apps/web`, `apps/mobile`); shared logic in `packages/*`. Never import from `apps/` inside a package.
- `domain`, `validation`, `api-contracts`, `shared-utils` (and the other neutral packages) must not import React DOM, MUI, React Native or Expo.
- `ui-web` = React DOM + MUI Core; `ui-native` = React Native + Paper. Never share DOM components with native.
- Features are vertical slices; import another feature only through its `index.ts`.
- Server data lives in TanStack Query (never copied into Redux). URL holds web filters/sort/page.
- The frontend never makes security decisions: guards and hidden controls are UX only.
- Never store tokens in `localStorage`/`AsyncStorage`; never log tokens or personal data (`redact()`).
- User-visible text comes from `@cm/localization` (add keys to every locale; a test enforces parity).

## Verify before pushing

```bash
pnpm verify      # format, boundaries, lint, typecheck, unit tests, builds, licence gate
pnpm e2e:web     # Playwright journeys + axe-core accessibility
```
