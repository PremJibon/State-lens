# State Lens — UI Component Registry

## Purpose

Record every new reusable UI component here. After creating a UI component, run `/imprint` to capture its visual patterns and add an entry to this registry.

## Rule

Build a component. Run `/imprint`. Move on. Every time. Without exception.

## Registry Entries

### Shell

File: src/components/layout/Shell.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-background)]                  |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-md)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-4)], pt-[var(--size-header-height)] |
| Hover state      | hover:bg-[var(--color-border)]                |
| Shadow           | shadow-[var(--shadow-sm)]                     |
| Accent usage     | bg-[var(--color-accent-primary)]              |

**Pattern notes:**
Client layout shell. Header is fixed at `--size-header-height`; main area pads top by the same token and shifts right by the sidebar width (16rem collapsed / 24rem expanded). On screens below 768px the sidebar becomes a fixed left drawer with an overlay backdrop. No hardcoded hex or raw color classes.
**Accessibility:** Both `<aside>` sidebars carry `aria-label` ("Sidebar navigation" / "Navigation drawer"); sidebar toggle SVGs are `aria-hidden="true"`; collapse button and drawer close are `h-12 w-12` (48px touch target); `transition-width`/`transition-transform` are dropped under `prefers-reduced-motion: reduce`. `<main>` exposes `id="main-content"` for the skip-to-content link in the root layout.

### Header

File: src/components/layout/Header.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface)]                     |
| Border           | border-b-[var(--color-border)]                |
| Border radius    | rounded-[var(--radius-md)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | px-4, gap-3, h-[var(--size-header-height)]    |
| Hover state      | hover:bg-[var(--color-text-muted)]            |
| Shadow           | shadow-[var(--shadow-sm)]                     |
| Accent usage     | none                                          |

**Pattern notes:**
Fixed top header containing the app name, optional menu toggle, and ThemeToggle. Height driven by `--size-header-height` token. Server component rendering a client ThemeToggle. App brand "State Lens" is rendered as an `<h1>` (visually styled via token classes, not sr-only only) to anchor the page heading hierarchy.

### ThemeToggle

File: src/components/theme-toggle/ThemeToggle.tsx
Last updated: 2026-12-01T15:22:18Z

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface)]                     |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-md)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | none                                          |
| Spacing          | h-12 w-12 (44px+ touch target)                |
| Hover state      | hover:bg-[var(--color-accent-primary)] hover:text-[var(--color-background)] |
| Shadow           | none                                          |
| Accent usage     | bg-[var(--color-accent-primary)]              |

**Pattern notes:**
'use client'. Toggles `data-theme` and `.dark` class on `<html>`, persists to `state-lens:theme` localStorage, respects `prefers-color-scheme`. Touch target 48px. Uses SVG sun/moon icons with `aria-hidden` and `sr-only` label.

### EmptyState

File: src/components/empty-state/EmptyState.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface)]                     |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-lg)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-16)], gap-4, mt-[var(--space-6)] |
| Hover state      | hover:bg-[var(--color-accent-secondary)]      |
| Shadow           | shadow-[var(--shadow-sm)]                     |
| Accent usage     | bg-[var(--color-accent-primary)]              |

**Pattern notes:**
"Create your first state." empty state with optional primary action button. Default button meets 44px touch target (h-12). Accepts `title`, `description`, and `action` props. Node icon sized with `--size-node-height`/`--size-node-width` tokens. Border radius uses `rounded-[var(--radius-lg)]` token; min-height expressed as `min-h-[calc(6 * var(--space-16))]` (24rem) with no hardcoded arbitrary value. Renders `<h2>`; page-level `<h1>` lives in `Header.tsx`.

### EditorControls

File: src/components/editor/EditorControls.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface)]                     |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-md)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-3)], gap-[var(--space-3)]      |
| Hover state      | hover:bg-[var(--color-accent-primary)]        |
| Shadow           | none                                          |
| Accent usage     | bg-[var(--color-accent-primary)], ring-[var(--color-accent-primary)] |

**Pattern notes:** Toolbar with Add State button, Initial/Final toggle switches (role="switch"), Delete Selected (danger, error token), Reset Simulation. Global Delete/Backspace handler guarded against focused inputs. `ModeToggle` switch buttons are `h-12` (48px touch target).

### StateForm

File: src/components/editor/StateForm.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface)]                     |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-lg)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-6)], gap-[var(--space-4)]      |
| Hover state      | hover:bg-[var(--color-accent-secondary)]      |
| Shadow           | shadow-[var(--shadow-md)]                     |
| Accent usage     | bg-[var(--color-accent-primary)], text-[var(--color-background)] |

**Pattern notes:** Dialog (role="dialog", aria-modal) with label input, X/Y number inputs, Initial/Final toggle switches. Enter submits, Escape closes, autoFocus on label input. `FormSwitch` buttons are `h-12` (48px touch target). Dialog traps Tab focus while open; Escape closes the dialog and returns focus to the previously focused trigger element. Renders `<h2>` as a dialog heading.

### TransitionForm

File: src/components/editor/TransitionForm.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface)]                     |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-lg)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-6)], gap-[var(--space-4)]      |
| Hover state      | hover:bg-[var(--color-accent-secondary)]      |
| Shadow           | shadow-[var(--shadow-md)]                     |
| Accent usage     | bg-[var(--color-accent-primary)], text-[var(--color-background)] |

**Pattern notes:** Dialog (role="dialog", aria-modal) with disabled source/target fields, label input. Enter submits, Escape closes, autoFocus on label input. Dialog traps Tab focus while open; Escape closes the dialog and returns focus to the previously focused trigger element. Renders `<h2>` as a dialog heading.

### GraphCanvas

File: src/components/graph/Canvas.tsx
Last updated: 2026-12-02T06:45:00Z

| Property         | Class           |
| ---------------- | --------------- |
| Background       | bg-[var(--color-background)] |
| Border           | none            |
| Border radius    | none            |
| Text — primary   | text-[var(--color-text-primary)] |
| Text — secondary | none            |
| Spacing          | p-[var(--space-16)] (EmptyState), min-h-[20rem] |
| Hover state      | transition-colors duration-200 |
| Shadow           | none            |
| Accent usage     | none            |

**Pattern notes:** Client component composing `<ReactFlow />` with `<Controls />`, `<Background />`, `<MiniMap />`. Derives nodes/edges from StateMachine store. Wires useSelection and useUndoRedo. Renders EmptyState when no states exist. SSR-safe initialization (Date.now() deferred from prerender).

### StateNode

File: src/components/graph/StateNode.tsx
Last updated: 2026-12-02T06:45:00Z

| Property         | Class           |
| ---------------- | --------------- |
| Background       | bg-[var(--color-state-node/initial/final/current)] |
| Border           | border-[var(--color-border/accent-primary)] |
| Border radius    | rounded-[var(--radius-md)] |
| Text — primary   | text-[var(--color-text-primary)] |
| Text — secondary | text-[var(--color-text-muted)] |
| Spacing          | p-[var(--space-1)], gap-[var(--space-1)] |
| Hover state      | transition-colors duration-200 cursor-pointer |
| Shadow           | shadow-[var(--shadow-sm/md)] |
| Accent usage     | bg-[var(--color-accent-primary)] for selected/highlighted |

**Pattern notes:** Custom React Flow node renderer. Renders state label with initial/final badges and current-state indicator. ARIA label includes state name and attributes. role="button", tabIndex={0}, focus-visible ring. Uses Handle components for source/target connections.

### TransitionEdge

File: src/components/graph/TransitionEdge.tsx
Last updated: 2026-12-02T06:45:00Z

| Property         | Class           |
| ---------------- | --------------- |
| Background       | none            |
| Border           | none            |
| Border radius    | none            |
| Text — primary   | fill-[var(--color-transition/transition-label)] |
| Text — secondary | none            |
| Spacing          | none            |
| Hover state      | stroke-[var(--color-accent-primary)] when selected |
| Shadow           | none            |
| Accent usage     | stroke/fill-[var(--color-accent-primary)] when selected |

**Pattern notes:** Custom React Flow edge renderer using SVG `<line>`, `<polygon>` arrowhead, `<text>` label. Stroke/fill uses transition token by default, accent-primary when selected. Label centered at midpoint with pointer-events-none.

### SimulatorPanel

File: src/components/simulator/SimulatorPanel.tsx
Last updated: 2026-12-02T07:37:37Z

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface)]                     |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-md)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-6)], gap-[var(--space-4)]      |
| Hover state      | hover:bg-[var(--color-accent-secondary)]      |
| Shadow           | shadow-[var(--shadow-md)]                     |
| Accent usage     | bg-[var(--color-accent-primary)], text-[var(--color-background)] |

**Pattern notes:**
'use client' simulator panel receiving currentState, availableTransitions, canTransition, isAtFinalState, onTriggerTransition, onReset from the useSimulation hook. Renders a current-state badge with bg-[var(--color-state-current)], one h-12 (48px touch target) trigger button per available transition, and a Reset button. Shows empty/final/no-transition messages with ARIA live regions. All colors via var(--color-*) tokens; no hardcoded hex or raw Tailwind color classes. Native `<button>` elements provide Enter/Space keyboard activation.

### ValidationPanel

File: src/components/validation/ValidationPanel.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface)]                     |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-md)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-6)], gap-[var(--space-4)]      |
| Hover state      | none                                          |
| Shadow           | shadow-[var(--shadow-md)]                     |
| Accent usage     | none                                          |

**Pattern notes:**
'use client' validation panel receiving `issues: ValidationIssue[]` prop. Renders each issue as a list item with a type badge (error token for missing-initial-state / invalid-transition, warning token for unreachable-state / dead-end-state) and the issue message. Shows "No validation issues found." in success token when empty. Uses var(--color-*) tokens exclusively; no hardcoded hex or raw Tailwind color classes. ARIA region label and status live region for accessibility.

### ImportExportPanel

File: src/components/import-export/ImportExportPanel.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface)]                     |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-md)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-6)], gap-[var(--space-4)]      |
| Hover state      | hover:bg-[var(--color-accent-primary)]        |
| Shadow           | shadow-[var(--shadow-md)]                     |
| Accent usage     | bg-[var(--color-accent-primary)], text-[var(--color-background)] |

**Pattern notes:**
'use client' import/export panel receiving `machine: StateMachine` and `onSave: (machine: StateMachine) => void` props. Export serializes machine to JSON and triggers a browser download. Import uses FileReader to read a .json file, validates with `validateMachineShape`, then calls `onSave` on success. Import errors surface via an alert live region with error token styling. File input is sr-only with a visible label button. All colors via var(--color-*) tokens; no hardcoded hex or raw Tailwind color classes.

## How to Use

At the start of any session involving UI work, read this registry before writing any component. Match existing patterns for the component type you are building.

### Format for new entries

```markdown
### [Component Name]

File: [filepath]
Last updated: [date]

| Property         | Class           |
| ---------------- | --------------- |
| Background       | [class]         |
| Border           | [class]         |
| Border radius    | [class]         |
| Text — primary   | [class]         |
| Text — secondary | [class]         |
| Spacing          | [class]         |
| Hover state      | [class]         |
| Shadow           | [class or none] |
| Accent usage     | [class or none] |

**Pattern notes:**
[Notes]
```

## How to Use

At the start of any session involving UI work, read this registry before writing any component. Match existing patterns for the component type you are building.
