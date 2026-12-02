# State Lens — UI Tokens

Centralized design token strategy. All components must use these tokens; no hardcoded hex values or arbitrary raw Tailwind color classes.

## Colors

Defined via Tailwind CSS config / CSS variables. Semantic names map to theme-aware values.

| Token | Semantic Name | Light Value | Dark Value |
|-------|--------------|-------------|------------|
| `--color-background` | Page background | surface-light | surface-dark |
| `--color-surface` | Card/panel surface | surface-light-elevated | surface-dark-elevated |
| `--color-border` | Subtle borders | border-light | border-dark |
| `--color-text-primary` | Primary body text | text-light-primary | text-dark-primary |
| `--color-text-secondary` | Secondary/labels | text-light-secondary | text-dark-secondary |
| `--color-text-muted` | Muted/caption text | text-light-muted | text-dark-muted |
| `--color-accent-primary` | Primary brand/action | accent-primary-light | accent-primary-dark |
| `--color-accent-secondary` | Secondary brand/action | accent-secondary-light | accent-secondary-dark |
| `--color-success` | Positive/validation pass | success-light | success-dark |
| `--color-warning` | Warning/caution | warning-light | warning-dark |
| `--color-error` | Error/validation fail | error-light | error-dark |
| `--color-state-node` | Default state node color | node-default-light | node-default-dark |
| `--color-state-initial` | Initial state node color | node-initial-light | node-initial-dark |
| `--color-state-final` | Final state node color | node-final-light | node-final-dark |
| `--color-state-current` | Current simulator state | node-current-light | node-current-dark |
| `--color-transition` | Transition edge/line | transition-light | transition-dark |
| `--color-transition-label` | Transition label text | transition-label-light | transition-label-dark |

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
| `--shadow-sm` | Subtle elevation | 0 1px 2px 0 rgb(0 0 0 / 0.05) |
| `--shadow-md` | Card elevation | 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1) |
| `--shadow-lg` | Modal/dialog elevation | 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1) |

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

- **Light:** background/surface/text tokens use light variants; borders are subtle gray
- **Dark:** background/surface/text tokens use dark variants; borders are subtle dark gray; accent colors adjusted for contrast

**Theme toggle:** A client component toggles a `data-theme` attribute on `<html>`; Tailwind applies light/dark variants accordingly.
