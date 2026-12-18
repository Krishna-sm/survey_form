# Daily Survey & Alarm Form (Tauri Monorepo Template)

A 100% local, zero-login desktop app template built with **Bun**, **Tauri (Rust)**, **React + TypeScript**, **Tailwind CSS**, and local ORM persistence.

## Story

An employee has a daily meeting at **11:00 AM**. They create a reusable **Form Template** (`11 AM Meeting Prep`) with checklist items (`Pitch`, `Pen`, `Laptop`, `Notepad`) and set an alarm for `10:45 AM`. When the alarm triggers, the template pops up on screen so they know what to carry and can record their completion locally.

## Monorepo Structure

```text
survey_form/
├── apps/
│   └── desktop/            # Tauri v2 + React + TypeScript + Tailwind CSS
├── packages/
│   ├── types/              # Shared TypeScript interfaces (@survey-form/types)
│   └── ui/                 # Shared Tailwind UI primitives (@survey-form/ui)
├── docs/                   # Architecture and template definitions
├── .github/workflows/ci.yml # GitHub Actions CI pipeline
├── .husky/pre-commit       # Pre-commit hook (bun fmt --check + bun check)
├── bunfig.toml             # Bun formatter ([fmt]) configuration
└── turbo.json              # Turborepo task pipeline
```

## Documentation

- [Architecture Overview](docs/architecture.md)
- [Form Template Specification](docs/template-spec.md)

## Quick Commands (Bun)

```bash
# Install workspace dependencies
bun install

# Format files (Bun native formatter)
bun fmt

# Check formatting without modifying files
bun fmt --check

# Typecheck across all monorepo packages
bun check

# Run Tauri desktop app in dev mode
bun run dev

# Run Vite UI only
bun run dev:ui

# Build frontend
bun run build
```
