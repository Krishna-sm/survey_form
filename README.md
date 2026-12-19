# Daily Survey & Alarm Form (Tauri Monorepo Template)

[![Latest Release](https://img.shields.io/github/v/release/Krishna-sm/survey_form?label=Latest%20Version)](https://github.com/Krishna-sm/survey_form/releases/latest)

A 100% local, zero-login desktop app template built with **Bun**, **Tauri (Rust)**, **React + TypeScript**, **Tailwind CSS**, and local ORM persistence.

## Download

Pre-built installers, release versions, SHA-256 checksums, and tagged source archives are published on [GitHub Releases](https://github.com/Krishna-sm/survey_form/releases/latest) (no login required):

| Platform | Architecture                          | Package               | Download                                                                     |
| -------- | ------------------------------------- | --------------------- | ---------------------------------------------------------------------------- |
| macOS    | Apple Silicon (`M1`–`M4` / `aarch64`) | `.dmg`                | [Latest Releases](https://github.com/Krishna-sm/survey_form/releases/latest) |
| Windows  | x64 (`x86_64`)                        | `-setup.exe` / `.msi` | [Latest Releases](https://github.com/Krishna-sm/survey_form/releases/latest) |
| Source   | Tagged snapshot                       | `.zip` / `.tar.gz`    | [All Releases](https://github.com/Krishna-sm/survey_form/releases)           |

> [!NOTE]
> Preview releases are currently not notarized with a paid Apple Developer ID / Windows certificate:
>
> - **macOS**: drag **Daily Survey** to **Applications**. If Gatekeeper blocks opening, go to **System Settings -> Privacy & Security -> Open Anyway**, or run `xattr -cr "/Applications/Daily Survey.app"` once in Terminal.
> - **Windows**: in SmartScreen, click **More info -> Run anyway**.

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
