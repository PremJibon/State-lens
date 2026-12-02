# State Lens — UI Tokens

Centralized design token strategy following a **Spatial UI + Precision Minimalism + Bento Grid** aesthetic. All components must use these tokens; no hardcoded hex values or arbitrary raw Tailwind color classes.

## Colors

Defined via Tailwind CSS config / CSS variables. Semantic names map to theme-aware values.

| Token | Semantic Name | Light Value | Dark Value |
|-------|--------------|-------------|------------|
| `--color-background` | Page background | `#f8fafc` | `#090d16` |
| `--color-surface` | Card/panel surface | `#f1f5f9` | `#111827` |
| `--color-surface-elevated` | Elevated card/popover surface | `#ffffff` | `#1e293b` |
| `--color-surface-glass` | Translucent floating overlay | `rgba(255, 255, 255, 0.84)` | `rgba(17, 24, 39, 0.84)` |
| `--color-border` | Subtle borders | `#e2e8f0` | `#283548` |
| `--color-border-strong` | Emphasized divider/border | `#cbd5e1` | `#3b4c66` |
| `--color-text-primary` | Primary body text | `#0f172a` | `#f8fafc` |
| `--color-text-secondary` | Secondary/labels | `#334155` | `#cbd5e1` |
| `--color-text-muted` | Muted/caption text | `#64748b` | `#94a3b8` |
| `--color-accent-primary` | Primary brand/action | `#2563eb` | `#3b82f6` |
| `--color-accent-hover` | Primary action hover | `#1d4ed8` | `#60a5fa` |
| `--color-accent-soft` | Subtle accent tint background | `rgba(37, 99, 235, 0.1)` | `rgba(59, 130, 246, 0.16)` |
| `--color-accent-secondary` | Secondary brand/action | `#475569` | `#94a3b8` |
| `--color-success` | Positive/validation pass | `#15803d` | `#4ade80` |
| `--color-warning` | Warning/caution | `#b45309` | `#fbbf24` |
| `--color-error` | Error/validation fail | `#dc2626` | `#f87171` |
| `--color-state-node` | Default state node card surface | `#ffffff` | `#162032` |
| `--color-state-initial` | Initial state node card surface | `#ecfdf5` | `#0c2922` |
| `--color-state-final` | Final state node card surface | `#fef2f2` | `#2d151b` |
| `--color-state-current` | Current simulator node card surface | `#f5f3ff` | `#21173b` |
| `--color-state-initial-accent` | Initial state badge/border accent | `#047857` | `#34d399` |
| `--color-state-final-accent` | Final state badge/border accent | `#dc2626` | `#f87171` |
| `--color-state-current-accent` | Current state ring/badge accent | `#7c3aed` | `#a78bfa` |
| `--color-transition` | Transition edge/line | `#64748b` | `#64748b` |
| `--color-transition-label` | Transition label text | `#1e293b` | `#e2e8f0` |
| `--color-canvas-grid` | Spatial canvas dot/grid pattern | `#cbd5e1` | `#1e293b` |

**Contrast rule:** All state node card surfaces (`--color-state-node`, `--color-state-initial`, `--color-state-final`, `--color-state-current`) maintain >= 7:1 contrast against `--color-text-primary` in both light and dark modes.

**Rule:** Components reference semantic token names (e.g., `text-primary`, `background`, `border`), never raw hex or raw Tailwind color classes like `bg-blue-500` or `text-red-600`.

## Typography

| Token | Semantic Name | Font Size | Line Height | Font Weight |
|-------|--------------|-----------|-------------|-------------|
| `--font-size-heading-xl` | Page headings | 1.875rem | 1.25 | 700 |
| `--font-size-heading-lg` | Section headings | 1.5rem | 1.33 | 600 |
| `--font-size-heading-md` | Sub-section headings | 1.25rem | 1.4 | 600 |
| `--font-size-body-lg` | Body text large | 1.125rem | 1.6 | 400 |
| `--font-size-body` | Body text | 1rem | 1.6 | 400 |
| `--font-size-body-sm` | Body text small | 0.875rem | 1.5 | 400 |
| `--font-size-caption` | Captions/labels | 0.75rem | 1.4 | 500 |
| `--font-size-code` | Inline code | 0.875rem | 1.5 | 400 |

**Font family:** System/inter sans-serif for UI; monospace for code snippets and JSON.

## Spacing

| Token | Semantic Name | Value |
|-------|--------------|-------|
| `--space-1` | Extra tight | 0.25rem |
| `--space-2` | Tight | 0.5rem |
| `--space-3` | Comfortable | 0.75rem |
| `--space-4` | Standard | 1rem |
| `--space-6` | Relaxed | 1.5rem |
| `--space-8` | Loose | 2rem |
| `--space-12` | Section gap | 3rem |
| `--space-16` | Page padding | 4rem |

## Border Radius

| Token | Semantic Name | Value |
|-------|--------------|-------|
| `--radius-sm` | Small elements (badges, pills) | 0.25rem |
| `--radius-md` | Default (inputs, buttons, cards) | 0.375rem |
| `--radius-lg` | Large panels/modals | 0.5rem |
| `--radius-full` | Circles/avatars | 9999px |

## Shadows

| Token | Semantic Name | Value |
|-------|--------------|-------|
| `--shadow-sm` | Subtle elevation | `0 1px 2px 0 rgb(15 23 42 / 0.05)` (dark: `0 1px 2px 0 rgb(0 0 0 / 0.3)`) |
| `--shadow-md` | Card elevation | `0 4px 10px -2px rgb(15 23 42 / 0.08), 0 2px 4px -2px rgb(15 23 42 / 0.05)` |
| `--shadow-lg` | Modal/dialog elevation | `0 12px 24px -4px rgb(15 23 42 / 0.12), 0 4px 8px -4px rgb(15 23 42 / 0.06)` |
| `--shadow-glow` | Active simulator state halo | `0 0 0 3px rgb(124 58 237 / 0.18), 0 8px 20px -4px rgb(124 58 237 / 0.22)` |

## Component Sizing

| Token | Semantic Name | Value |
|-------|--------------|-------|
| `--size-header-height` | Top navigation header | 4rem |
| `--size-sidebar-width` | Left sidebar (collapsed/expanded) | 16rem / 24rem |
| `--size-button-height` | Default button height | 2.75rem |
| `--size-input-height` | Default input height | 2.5rem |
| `--size-node-width` | Default state node width | 14rem |
| `--size-node-height` | Default state node height | 4rem |

## Themes

- **Light:** background/surface/text tokens use light variants; borders are subtle slate gray
- **Dark:** background/surface/text tokens use deep obsidian variants; borders are crisp dark slate; accent and state surface colors tuned for high contrast

**Theme toggle:** A client component toggles a `data-theme` attribute on `<html>`; Tailwind applies light/dark variants accordingly.
