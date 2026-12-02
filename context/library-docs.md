# State Lens — Library Docs

## Installed Libraries

| Library | Version | Purpose | Docs |
|---------|---------|---------|------|
| next | 16.4.6 | App Router framework | `node_modules/next/dist/docs/` |
| react | 19.3.0 | UI library | react.dev |
| react-dom | 19.3.0 | React DOM renderer | react.dev |
| tailwindcss | 4.3.3 | Styling / design tokens | tailwindcss.com |
| @tailwindcss/turbopack | 4.3.3 | Tailwind Turbopack integration | tailwindcss.com |
| typescript | ^5 | Type checking | typescriptlang.org |
| eslint | ^9 | Linting | eslint.org |
| eslint-config-next | 16.4.6 | Next.js ESLint config | nextjs.org |
| @types/node | ^20 | Node types | DefinitelyTyped |
| @types/react | ^19 | React types | DefinitelyTyped |
| @types/react-dom | ^19 | React DOM types | DefinitelyTyped |

## Graph Visualization Library

**Selected:** React Flow (`reactflow` package), version 11.11.4.

**Why React Flow:**
- Latest npm version 11.11.4; peer dependencies `react >=17`, `react-dom >=17` — fully compatible with React 19.3.0.
- Written in TypeScript; ships its own types (no separate `@types` package needed).
- Built-in node/edge interaction: drag, select, connect, pan, zoom, fit-view.
- Custom node and edge components render standard React, so Tailwind design tokens from `context/ui-tokens.md` apply directly.
- Accessibility support (keyboard navigation, ARIA attributes) per `context/ui-rules.md`.
- Active maintenance, large ecosystem, no paid tier required for core features.

**Rejected candidates:**
- `react-graph-visual`: not published on npm (404), cannot be used.
- `d3-force`: no React bindings; would require a custom React wrapper and more implementation effort for interactions.
- `Cytoscape.js`: no React bindings; heavier API surface, less idiomatic React integration.

**Integration notes:**
- Import from `reactflow`. Use `<ReactFlow />`, `<Controls />`, `<Background />`, `<MiniMap />`, `<Node />`, `<Edge />`.
- Wrap canvas interactivity in a client component (`'use client'`); React Flow requires browser APIs and event handlers.
- Custom node/edge components receive React Flow props and render with Tailwind token classes; keep them presentational.
- Fit-view and pan/zoom handled by React Flow internals; no custom D3 force layout needed.
- State machine data (nodes/edges) is derived from `src/lib/state-machine.ts` types; React Flow is the view layer only.

**Project-specific wrappers:**
- `src/components/graph/StateNode.tsx` — custom node renderer (presentational, Tailwind tokens).
- `src/components/graph/TransitionEdge.tsx` — custom edge renderer (presentational, Tailwind tokens).
- `src/components/graph/GraphCanvas.tsx` — client component composing `<ReactFlow />` with nodes/edges from the store.

Record every installed library here with version and purpose after installation.

## JSM Agent Skills

| Skill | Location | Status | Notes |
|-------|----------|--------|-------|
| architect | `C:\Users\premj\.kilocode\skills\jsm\architect\SKILL.md` | Installed | Manual invocation — read SKILL.md and follow instructions |
| imprint | `C:\Users\premj\.kilocode\skills\jsm\imprint\SKILL.md` | Installed | Manual invocation |
| review | `C:\Users\premj\.kilocode\skills\jsm\review\SKILL.md` | Installed | Manual invocation |
| recover | `C:\Users\premj\.kilocode\skills\jsm\recover\SKILL.md` | Installed | Manual invocation |
| remember | `C:\Users\premj\.kilocode\skills\jsm\remember\SKILL.md` | Installed | Manual invocation |

**Invocation method:** Kilo does not execute slash commands natively. To use a skill, read its SKILL.md file and follow the instructions manually. Preserve original skill instructions exactly as authored.

## Integration Rules

1. Before using any third-party library, load its installed skill if available, then read this file.
2. Record every installed library here with version and purpose.
3. No hardcoded hex values or raw Tailwind color classes — use `context/ui-tokens.md`.
4. No paid APIs, no mandatory authentication, no unnecessary backend infrastructure.
5. Graph visualization library selected after research and documented here before use.
