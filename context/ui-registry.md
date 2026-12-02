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
| Background       | bg-[var(--color-background)], bg-[var(--color-surface)] |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-md)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-4, gap-4, pt-[var(--size-header-height)]    |
| Hover state      | hover:bg-[var(--color-surface-elevated)]      |
| Shadow           | shadow-[var(--shadow-sm)] / shadow-[var(--shadow-lg)] |
| Accent usage     | focus-visible:ring-[var(--color-accent-primary)] |

**Pattern notes:**
Spatial flex layout shell (`h-[100dvh]`). Desktop sidebar (`w-80 lg:w-96`, collapsible to `w-14`) sits in flex flow next to `<main id="main-content">` and optional `footerPanel` diagnostics drawer; mobile uses a fixed drawer with keyboard-operable backdrop and `Escape` dismissal.

### Header

File: src/components/layout/Header.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface-glass)] backdrop-blur-md |
| Border           | border-b border-[var(--color-border)]         |
| Border radius    | rounded-[var(--radius-md)] / rounded-[var(--radius-full)] |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | px-3 sm:px-4, gap-2 sm:gap-3, h-[var(--size-header-height)] |
| Hover state      | hover:bg-[var(--color-accent-soft)]           |
| Shadow           | shadow-[var(--shadow-sm)]                     |
| Accent usage     | bg-[var(--color-accent-soft)], text-[var(--color-accent-primary)] |

**Pattern notes:**
Client Spatial command bar containing mobile menu toggle, brand SVG mark, `<h1>State Lens</h1>`, inline-editable machine name, multi-machine switcher dropdown, Examples button, clickable Validation status pill, and `ThemeToggle`.

### ThemeToggle

File: src/components/theme-toggle/ThemeToggle.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface-elevated)]            |
| Border           | border border-[var(--color-border)]           |
| Border radius    | rounded-[var(--radius-md)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | none                                          |
| Spacing          | h-11 w-11 (44px touch target)                 |
| Hover state      | hover:bg-[var(--color-accent-soft)] hover:border-[var(--color-accent-primary)] |
| Shadow           | shadow-[var(--shadow-sm)]                     |
| Accent usage     | focus-visible:ring-[var(--color-accent-primary)] |

**Pattern notes:**
'use client' using `useSyncExternalStore` for hydration-safe `state-lens:theme` sync without returning `null` on SSR.

### ExamplesModal

File: src/components/examples/ExamplesModal.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface-elevated)], bg-[var(--color-surface)] |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-lg)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-6, gap-4                                    |
| Hover state      | hover:border-[var(--color-border-strong)], hover:bg-[var(--color-accent-hover)] |
| Shadow           | shadow-[var(--shadow-lg)]                     |
| Accent usage     | bg-[var(--color-accent-primary)], bg-[var(--color-accent-soft)] |

**Pattern notes:**
Accessible `role="dialog"` Bento grid modal presenting curated `EXAMPLE_PRESETS` with category pills, state/transition counts, `useFocusTrap`, and `Escape`/backdrop dismissal.

### EmptyState

File: src/components/empty-state/EmptyState.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface-elevated)]            |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-lg)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-8)], gap-[var(--space-6)]      |
| Hover state      | hover:bg-[var(--color-accent-hover)]          |
| Shadow           | shadow-[var(--shadow-md)]                     |
| Accent usage     | bg-[var(--color-accent-primary)], text-[var(--color-accent-primary)] |

**Pattern notes:**
Spatial welcome Bento card with primary CTA and optional quick-start `EXAMPLE_PRESETS` loader grid. Renders `<h2>`.

### EditorControls

File: src/components/editor/EditorControls.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface-elevated)]            |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-lg)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-4)], gap-[var(--space-4)]      |
| Hover state      | hover:border-[var(--color-accent-primary)], hover:bg-[var(--color-accent-soft)] |
| Shadow           | shadow-[var(--shadow-sm)]                     |
| Accent usage     | bg-[var(--color-accent-primary)], border-[var(--color-state-initial-accent)], border-[var(--color-state-final-accent)] |

**Pattern notes:**
Context-aware Bento Inspector showing live editable fields and Initial/Final switches for the selected state, live label input for the selected transition, or quick canvas actions when nothing is selected.

### StateForm

File: src/components/editor/StateForm.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface-elevated)]            |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-lg)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-6)], space-y-[var(--space-4)]  |
| Hover state      | hover:bg-[var(--color-accent-hover)]          |
| Shadow           | shadow-[var(--shadow-lg)]                     |
| Accent usage     | bg-[var(--color-accent-primary)]              |

**Pattern notes:**
Accessible dialog (`useFocusTrap`, Escape focus return) with prominent Label and Initial/Final switches, plus collapsible `<details>` for advanced X/Y coordinates initialized via `defaultPosition`.

### TransitionForm

File: src/components/editor/TransitionForm.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface-elevated)]            |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-lg)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-6)], space-y-[var(--space-4)]  |
| Hover state      | hover:bg-[var(--color-accent-hover)]          |
| Shadow           | shadow-[var(--shadow-lg)]                     |
| Accent usage     | bg-[var(--color-accent-primary)]              |

**Pattern notes:**
Accessible dialog (`useFocusTrap`, Escape focus return) displaying `sourceLabel -> targetLabel` chip and monospace event label input.

### GraphCanvas

File: src/components/graph/Canvas.tsx
Last updated: 2026-12-02

| Property         | Class           |
| ---------------- | --------------- |
| Background       | bg-[var(--color-background)] |
| Border           | border-[var(--color-border)] (floating HUD) |
| Border radius    | rounded-[var(--radius-lg)] (floating HUD) |
| Text — primary   | text-[var(--color-text-primary)] |
| Text — secondary | none            |
| Spacing          | p-1.5 (HUD)     |
| Hover state      | hover:bg-[var(--color-accent-soft)] |
| Shadow           | shadow-[var(--shadow-md)] (HUD) |
| Accent usage     | bg-[var(--color-accent-primary)] |

**Pattern notes:**
`ReactFlowProvider` + `CanvasInner` with unified selection props, floating translucent Spatial HUD (`+ Add State`, `Auto-Layout`, `Fit View`, `Undo`, `Redo`), double-click pane state creation, self-loop support, and programmatic `focusTarget` centering.

### StateNode

File: src/components/graph/StateNode.tsx
Last updated: 2026-12-02

| Property         | Class           |
| ---------------- | --------------- |
| Background       | bg-[var(--color-state-node)], bg-[var(--color-state-initial)], bg-[var(--color-state-final)], bg-[var(--color-state-current)] |
| Border           | border-[var(--color-border-strong)], border-[var(--color-accent-primary)], border-[var(--color-state-current-accent)] |
| Border radius    | rounded-[var(--radius-lg)] |
| Text — primary   | text-[var(--color-text-primary)] |
| Text — secondary | none            |
| Spacing          | px-[var(--space-3)] py-[var(--space-2)] |
| Hover state      | transition-[box-shadow,border-color,background-color] duration-200 |
| Shadow           | shadow-[var(--shadow-sm)], shadow-[var(--shadow-md)], shadow-[var(--shadow-glow)] |
| Accent usage     | bg-[var(--color-state-initial-accent)], bg-[var(--color-state-final-accent)], bg-[var(--color-state-current-accent)] |

**Pattern notes:**
High-contrast Spatial node card with `Initial`/`Final`/`Active` pills, `animate-pulse-ring` indicator, validation issue dot/border, and double-click inline rename.

### TransitionEdge

File: src/components/graph/TransitionEdge.tsx
Last updated: 2026-12-02

| Property         | Class           |
| ---------------- | --------------- |
| Background       | bg-[var(--color-surface-elevated)], bg-[var(--color-state-current)] (label pill) |
| Border           | border-[var(--color-border-strong)], border-[var(--color-accent-primary)] |
| Border radius    | rounded-[var(--radius-full)] |
| Text — primary   | text-[var(--color-transition-label)], text-[var(--color-text-primary)] |
| Text — secondary | none            |
| Spacing          | px-2.5 py-0.5   |
| Hover state      | hover:border-[var(--color-accent-primary)] |
| Shadow           | shadow-[var(--shadow-sm)] |
| Accent usage     | stroke-[var(--color-accent-primary)], stroke-[var(--color-state-current-accent)] |

**Pattern notes:**
Bezier curve edge with self-loop cubic arc, bidirectional offset, 18px invisible hit area, active simulation dash highlight, and clickable `EdgeLabelRenderer` pill.

### SimulatorPanel

File: src/components/simulator/SimulatorPanel.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface-elevated)]            |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-lg)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-4)], gap-[var(--space-4)]      |
| Hover state      | hover:bg-[var(--color-accent-hover)], hover:bg-[var(--color-accent-soft)] |
| Shadow           | shadow-[var(--shadow-sm)]                     |
| Accent usage     | bg-[var(--color-accent-primary)], bg-[var(--color-state-current)] |

**Pattern notes:**
Bento simulator card with current-state pill, clickable outgoing transition chips (`label -> targetLabel`), `Step` and `Reset` buttons, and scrollable execution history list.

### ValidationPanel

File: src/components/validation/ValidationPanel.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface-elevated)], bg-[var(--color-surface)] |
| Border           | border-[var(--color-border)], border-[var(--color-success)] |
| Border radius    | rounded-[var(--radius-lg)] / rounded-[var(--radius-md)] |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-4)], gap-[var(--space-3)]      |
| Hover state      | hover:border-[var(--color-accent-primary)] hover:bg-[var(--color-accent-soft)] |
| Shadow           | shadow-[var(--shadow-sm)]                     |
| Accent usage     | text-[var(--color-accent-primary)], bg-[var(--color-error)], bg-[var(--color-warning)] |

**Pattern notes:**
Bento diagnostics panel supporting clickable issue items via `onSelectIssue` to highlight and pan to offending graph elements.

### ImportExportPanel

File: src/components/import-export/ImportExportPanel.tsx
Last updated: 2026-12-02

| Property         | Class                                         |
| ---------------- | --------------------------------------------- |
| Background       | bg-[var(--color-surface-elevated)], bg-[var(--color-surface)] |
| Border           | border-[var(--color-border)]                  |
| Border radius    | rounded-[var(--radius-lg)]                    |
| Text — primary   | text-[var(--color-text-primary)]              |
| Text — secondary | text-[var(--color-text-secondary)]            |
| Spacing          | p-[var(--space-4)], gap-[var(--space-4)]      |
| Hover state      | hover:bg-[var(--color-accent-hover)], hover:bg-[var(--color-accent-soft)] |
| Shadow           | shadow-[var(--shadow-sm)]                     |
| Accent usage     | bg-[var(--color-accent-primary)]              |

**Pattern notes:**
Tabbed Bento card (`JSON` | `Mermaid` | `XState`) with styled Import/Export JSON controls, code preview `<pre>`, and clipboard copy feedback.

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
