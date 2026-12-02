# State Lens — Architecture

## Overview

State Lens is a client-side Next.js application with local browser persistence. There is no backend infrastructure. All state machine data lives in the browser (localStorage) and is exchanged via JSON import/export.

## Component Boundaries

### Server Components
- Root layout and page shells
- Static content and markdown documentation
- No interactivity required

### Client Components
- Graph canvas / visualization area (React Flow)
- State node and transition edge editors
- Simulator control panel
- Validation results display
- Import/export file handlers
- Theme toggle

### Shared (no `'use client'`, importable from both)
- State machine data types and schemas (`src/lib/state-machine.ts`)
- Validation logic (pure functions)
- Persistence adapters (localStorage, `src/lib/persistence.ts`)

## Data Flow

1. User creates/edits states and transitions in the graph editor
2. Editor updates a client-side state machine store (React state)
3. Store is persisted to localStorage on change via the persistence adapter
4. Simulator reads from the store, steps through transitions
5. Validation engine inspects the store and reports issues
6. Import/export serializes/deserializes the store to/from JSON

## State Management

- React state (useState/useReducer) for editor and simulator state
- localStorage for persistence across page reloads
- No external state management library (keep it minimal)

## Persistence Strategy

- Local browser persistence via `localStorage`
- Key prefix: `state-lens:<machine-id>` for individual machines
- Index key: `state-lens:index` for the machine listing (id, name, updatedAt)
- Auto-save on editor changes
- Manual import/export for portability

## Graph Visualization

- Library: React Flow (`reactflow` v11.11.4)
- Client component boundary only; server components never import it
- Custom node/edge components render with Tailwind design tokens

## Boundaries (finalized in Phase 1)

- Graph visualization library: React Flow (recorded in `context/library-docs.md`)
- Editor/simulator/validation separation confirmed: validation is a pure function module with no React dependency
- No backend API routes planned
