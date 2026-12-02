# State Lens — UI Rules

## Responsive Design

- Mobile-first breakpoints: `sm` (640px), `md` (768px), `lg` (1024px), `xl` (1280px)
- Graph editor canvas fills available width; on small screens, side panels stack vertically or become collapsible drawers
- Simulator controls stack vertically on mobile, horizontal on desktop
- Minimum touch target: 44px × 44px for all interactive elements

## Accessibility

- All interactive elements are keyboard navigable (Tab order follows visual flow)
- Focus rings visible on all focusable elements (use `focus-visible` ring token)
- Color never used as the sole means of conveying meaning (validation states pair color with icon/text)
- ARIA labels on graph nodes, transitions, and simulator controls
- Sufficient contrast ratios (WCAG AA minimum) for all text/background combinations
- Alt text or accessible names for all non-decorative imagery/icons

## Visual Consistency

- All components use tokens from `context/ui-tokens.md`
- Border radius, spacing, shadows, and colors follow the token table
- No hardcoded hex values or arbitrary raw Tailwind color classes
- Component patterns documented in `context/ui-registry.md`
- Consistent heading hierarchy (h1 → h2 → h3 → h4)

## Interaction Behavior

- Hover states on interactive elements (subtle background/border change)
- Active/pressed states on buttons (slight scale-down or invert)
- Disabled states visually distinct (lower opacity, cursor not-allowed)
- Transitions between states animate smoothly (max 200ms)
- Tooltips on graph nodes/edges for labels and metadata

## Loading and Empty States

- Empty graph: "No states yet. Create your first state." with primary action button
- Empty simulator: "Select a state machine to simulate." 
- Loading spinners only for async operations (import parsing, export generation)
- Skeleton placeholders preferred over spinners for content loading

## Error States

- Validation errors displayed inline near the relevant graph element
- Import errors: clear message + option to retry with different file
- Network/storage errors: non-fatal, with recovery action (e.g., "Try again")
- Error messages use the error token color and include an icon
- Never show raw stack traces or technical internals to users

## Keyboard Accessibility

- `Enter`/`Space` activates buttons and links
- `Escape` closes modals, dropdowns, and clears selection
- `Arrow keys` navigate between graph nodes (when focused)
- `Delete`/`Backspace` removes selected state or transition
- `Ctrl/Cmd + Z` undo (editor actions), `Ctrl/Cmd + Y` redo
- All modal dialogs trap focus and return focus to trigger on close
