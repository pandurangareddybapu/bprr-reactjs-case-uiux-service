# Design system & Penpot workflow

**Source of truth:** `packages/design-tokens/src`. Penpot (MPL-2.0, self-hostable) is the design
tool; it consumes the same tokens so designs and code never drift.

## Tokens

| Group                                        | File                                               | Notes                                                                                    |
| -------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Colour ramps                                 | `color.ts`                                         | Raw palette — never used directly by components                                          |
| Semantic roles                               | `semantic.ts`, `themes/light.ts`, `themes/dark.ts` | background, surface, text, border, primary, success, warning, danger, info, focus ring … |
| Tones                                        | `themes/*` → `tones`                               | `fg / bg / border / solid / onSolid` per tone; all pairs tested ≥ 4.5:1                  |
| Typography                                   | `typography.ts`                                    | System font stack (no font licences); absolute line heights                              |
| Spacing / radius / layout / motion / z-index | `spacing.ts`                                       | 4 px grid; min touch target 48                                                           |
| Breakpoints                                  | `breakpoints.ts`                                   | xs 0 · sm 600 · md 900 · lg 1200 · xl 1536 → mobile / tablet / laptop / desktop          |
| Elevation                                    | `elevation.ts`                                     | CSS shadow + RN shadow/elevation                                                         |
| Focus                                        | `semantic.ts`                                      | 2 px ring, 2 px offset                                                                   |
| Icons                                        | `icons.ts`                                         | Shared Lucide names                                                                      |

Platform mapping: `ui-web/src/theme/createMuiTheme.ts` (MUI CSS variables, light + dark schemes,
plus `--cm-*` variables) and `ui-native/src/theme/paperTheme.ts` (MD3 colour roles).

Accessibility is tested, not assumed: `packages/design-tokens/tests/tokens.test.ts` checks WCAG
contrast for every text/surface and tone pair in both themes.

## Penpot round-trip

```bash
pnpm tokens:penpot   # writes packages/design-tokens/penpot/tokens.json (W3C DTCG format)
```

In Penpot: _Tokens_ panel → _Import_ → choose `tokens.json`. Sets: `core`, `light`, `dark`; themes
_Light_ and _Dark_. Proposed token changes are made in code (PR + contrast tests), then re-exported.
