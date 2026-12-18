# Security model

The backend is authoritative for authentication and authorisation. Frontend guards, hidden
buttons and masking only shape the user experience.

| Concern           | Web                                                                                                                   | Mobile                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Sign-in           | BFF performs OIDC Authorization Code + PKCE; browser gets an HttpOnly, Secure, SameSite cookie (`VITE_BFF_LOGIN_URL`) | System browser (ASWebAuthenticationSession / Custom Tabs) Authorization Code + PKCE via `expo-auth-session` |
| Token storage     | None in JavaScript (cookie session)                                                                                   | `expo-secure-store`, device-only, no backups                                                                |
| Renewal           | BFF session; 401 → session-expired dialog with safe `returnTo`                                                        | Refresh-token rotation; one refresh-and-retry on 401                                                        |
| Sign-out          | BFF logout; query cache cleared                                                                                       | Tokens deleted, refresh token revoked, drafts wiped, cache cleared                                          |
| CSRF              | Double-submit `XSRF-TOKEN` → `X-XSRF-TOKEN` on mutating requests                                                      | Not applicable (bearer)                                                                                     |
| Authorisation UX  | `RequirePermission`, `Can`, resource policies (`canEditCase`, `canAssignCase`)                                        | Same `auth-core` helpers                                                                                    |
| Sensitive data    | Backend masks PII (`sensitiveMasked`); UI announces masking                                                           | Same; nothing sensitive in AsyncStorage                                                                     |
| Logging           | `redact()` strips tokens/PII; transports log method/path/status/correlation id only                                   | Same                                                                                                        |
| Input             | Zod validates forms, URL params and critical responses; React escaping; no `dangerouslySetInnerHTML`                  | Same                                                                                                        |
| Redirects         | `returnTo` must be a same-site relative path                                                                          | Deep-link ids validated before navigation                                                                   |
| Exports           | Server-side, permission-checked, audited; CSV formula injection neutralised                                           | —                                                                                                           |
| Transport headers | CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP (`deploy/web/nginx.conf`)                               | ATS defaults; `allowBackup=false`                                                                           |
| Supply chain      | Frozen lockfile, licence gate, CycloneDX SBOM, `pnpm audit` in CI                                                     | Same                                                                                                        |
