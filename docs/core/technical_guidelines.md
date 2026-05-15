# Technical Guidelines & Stack

This document defines the project's tech stack and architectural patterns.

## Tech Stack
- **Language:** JavaScript (ES modules).
- **Runtime/Framework:** Node.js package exposing an OpenCode plugin via `@opencode-ai/plugin`.
- **Frontend (if applicable):** Not applicable; this package provides CLI/plugin workflow tooling.
- **State Management:** Repository-local YAML/Markdown/JSON files, generated OpenCode configuration, `.nomadworks/runtime/` generated session state, task/SCR registries, and optional Git-managed PAI roots.
- **Testing Framework:** Jest via `node --experimental-vm-modules`, run through `npm test`.
- **Build:** `npm run build` copies JavaScript sources into `dist/`; there is no TypeScript compile step.
- **Database/Storage:** Local filesystem plus Git repositories for durable project and PAI state; no application database is used.

## Architectural Patterns
- **Feature-First:** Organize code into distinct features or modules.
- **Repository Pattern:** Abstract data access behind repository interfaces where applicable.
- **Service Wrappers:** Wrap external APIs in generic, abstract interfaces.
- **Documentation First:** All architectural changes must be documented in `docs/` before implementation begins.

