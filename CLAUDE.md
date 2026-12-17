# CLAUDE.md

Follow everything in [AGENTS.md](AGENTS.md) — including the **mandatory open-source software policy** — and the architecture in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

Useful commands:

- `pnpm dev:web` — web app with the in-browser mock backend (sign in as `agent`, `supervisor`, `auditor` or `admin`, any password).
- `pnpm dev:mobile` — Expo dev server (mock backend in-process).
- `pnpm verify` / `pnpm e2e:web` — full quality gate.
- `pnpm governance` — boundaries, licence gate, SBOM and dependency report after dependency changes.
