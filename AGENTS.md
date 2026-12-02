# AGENTS.md — State Lens

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

Next.js APIs, conventions, and file structures may differ from your training data.

Before writing any Next.js implementation code:

1. Inspect the installed Next.js version.
2. Read the relevant documentation from:

`node_modules/next/dist/docs/`

3. Follow the installed version's actual conventions.
4. Check deprecation notices.
5. Never invent APIs based on outdated knowledge.
6. Never blindly copy code from old tutorials.

<!-- END:nextjs-agent-rules -->

## Project Identity

**Project:** State Lens

**Description:** An interactive state machine visualizer and simulator for software developers.

**Core purpose:** Help developers visually design, understand, simulate, validate, and export finite state machines.

**Target audience:**
- Frontend developers
- Backend developers
- Software engineering students
- Developers learning state management
- Engineers designing application workflows

**Main technologies:**
- Latest stable Next.js
- React
- TypeScript
- Tailwind CSS
- A suitable graph visualization library, selected after research
- Local browser persistence initially
- No paid APIs
- No mandatory authentication
- No unnecessary backend infrastructure

## Technology Stack

| Layer | Technology | Version | Notes |
|-------|-----------|---------|-------|
| Framework | Next.js | 16.4.6 | App Router |
| UI Library | React | 19.3.0 | |
| Language | TypeScript | ^5 | Strict mode |
| Styling | Tailwind CSS | 4.3.3 | Design tokens |
| Linter | ESLint | ^9 | eslint-config-next |
| Package Manager | npm | 12.2.2 | |
| Runtime | Node.js | v24.16.0 | |

## Mandatory Reading Order

Read all context files in this exact order before any implementation:

1. `AGENTS.md` — this file (project identity, rules, standards)
2. `context/project-overview.md` — product vision, purpose, target audience, features, scope
3. `context/architecture.md` — planned application architecture, boundaries, data flow
4. `context/ui-tokens.md` — centralized design tokens (colors, typography, spacing, etc.)
5. `context/ui-rules.md` — responsive design, accessibility, interaction behavior
6. `context/ui-registry.md` — reusable UI component registry (empty until first component)
7. `context/code-standards.md` — TypeScript conventions, naming, error handling, boundaries
8. `context/library-docs.md` — third-party libraries, versions, docs, skills, integration notes
9. `context/build-plan.md` — development phases, deliverables, dependencies, acceptance criteria
10. `context/progress-tracker.md` — phase checklist, current phase, blockers, next action

Re-read this list before starting any phase.

## Coding Standards

- TypeScript strict mode; no `any` without justification.
- Functional components with hooks; prefer server components, use client components only when interactivity requires it.
- Use design tokens from `context/ui-tokens.md` — never hardcoded hex values or raw Tailwind color classes.
- Follow `context/code-standards.md` for naming, organization, error handling, and separation of concerns.
- Update `context/ui-registry.md` after every new reusable UI component.
- Update `context/progress-tracker.md` after every meaningful task.

## Architecture Rules

- Read all context files before implementation.
- Follow the mandatory reading order.
- Server and client component boundaries per `context/code-standards.md`.
- No unnecessary backend infrastructure; local browser persistence initially.
- Graph visualization library selected after research and recorded in `context/library-docs.md`.
- No paid APIs, no mandatory authentication.

## UI and Design Rules

- Light and dark themes supported.
- Responsive layout.
- Useful empty states.
- Keyboard accessibility.
- Clear feedback.
- Professional developer-tool interface.
- No hardcoded hex values or raw Tailwind color classes in components.

## Testing Requirements

- Run lint before declaring a phase complete.
- Run build before declaring a phase complete.
- Test features end-to-end before claiming they work.
- Never silently skip failed tests.

## Git Safety Rules

- Never commit unless explicitly asked by the user.
- Never make destructive changes without permission.
- Inspect `git status`, `git diff`, and `git log --oneline -10` before committing.
- Stage only intended files; never commit secrets or keys.

## Progress-Tracking Requirements

- Mark a phase complete with `[x]` only when its acceptance criteria are verified.
- Update `context/progress-tracker.md` after every meaningful task.
- Do not start another phase without explicit developer approval.

## Skill Invocation Requirements

- `/architect` — before any complex feature.
- `/imprint` — after creating a UI component; update `context/ui-registry.md`.
- `/review` — before demos and phase completion.
- `/recover` — when an error persists after one corrective attempt.
- `/remember save` — at end of development session.
- `/remember restore` — when returning to an unfinished task.
- JSM skills are installed at `C:\Users\premj\.kilocode\skills\jsm\` as SKILL.md files.
- Kilo does not execute these slash commands natively; invoke them manually by reading the relevant SKILL.md and following its instructions.
- Preserve original skill instructions exactly as authored by JSM Mastery.

## Phase Approval Requirements

Development must happen in separate phases:

1. Complete the currently authorized phase.
2. Test and verify its acceptance criteria.
3. Update `context/progress-tracker.md`.
4. Mark the phase complete with `[x]` only when verified.
5. Save relevant decisions and progress (`/remember save`).
6. Generate a concise completion report.
7. Explain what the next phase will accomplish.
8. STOP and ask the developer for permission.

Never automatically start the next phase. Only continue when the developer explicitly approves (e.g., "Proceed with Phase 1.").

## Error Recovery

If the same problem persists after one corrective attempt:

STOP. Do not continue blindly modifying files.

Use `/recover` to diagnose the root cause. Determine whether the problem requires:
- A targeted fix
- A fundamental architectural rethink
- A clean reset

Report the diagnosis before proceeding.

## Rules That Never Change

1. Read all context files before implementation.
2. Follow the exact reading order specified above.
3. Never use hardcoded hex values or raw Tailwind color classes.
4. Update `context/progress-tracker.md` after every meaningful task.
5. Update `context/ui-registry.md` after every new UI component.
6. Before using any third-party library, load its installed skill if available, then read `context/library-docs.md`.
7. Read installed Next.js documentation before writing Next.js code.
8. Never claim a feature works without testing it.
9. Never silently skip failed tests.
10. Never make destructive changes without permission.
11. Keep documentation synchronized with the implementation.
12. Never start another phase without explicit developer approval.
