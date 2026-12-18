# Architecture Overview

## Design Principles

- **100% Local:** No external Java Servlet, Node.js server, or cloud backend.
- **No Login:** Launches directly into the user's alarm templates like a native alarm app.
- **Local Persistence (ORM):** Uses an ORM-backed local database stored in the OS app data directory.

## Tooling & Monorepo

- **Runtime & Workspaces:** Managed with **Bun** (`bun install`, `bun.lock`, `bunfig.toml`) and **Turborepo** (`turbo.json`).
- **Format:** `bun fmt` formats files using Bun's built-in formatter (`bunfmt`, configured in `bunfig.toml`).
- **Typecheck:** `bun check` runs Bun's TypeScript project-reference typechecker (`bun check --no-script -b`).

## Component Responsibilities

1. **Frontend (`apps/desktop/src`)**
   - Built with React, TypeScript, and Tailwind CSS v4.
   - Displays alarm-style template cards, template editor, alarm popup checklist, and daily history.
2. **Tauri Core (`apps/desktop/src-tauri`)**
   - Manages local SQLite persistence, background alarm timer, system tray, and popup window creation.
3. **Shared Packages (`packages/types`, `packages/ui`)**
   - Keeps TypeScript domain models and Tailwind components decoupled from the desktop shell.
