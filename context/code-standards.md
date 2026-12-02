# State Lens — Code Standards

## TypeScript Conventions

- Strict mode enabled (`tsconfig.json`); no `any` without a documented justification
- Prefer interfaces for object shapes, types for unions/aliases
- Explicit return types on exported functions
- Avoid `namespace`; use ES modules
- No `// @ts-ignore` without a comment explaining why

## Component Organization

- Functional components with hooks only
- Prefer Server Components; use Client Components (`'use client'`) only when interactivity requires it (event handlers, browser APIs, state)
- Client components live near their usage; shared client components under `src/components/`
- One component per file; filename matches component name (PascalCase)
- Co-locate component-specific types in the same file or a `types.ts` alongside

## Naming Conventions

- Components: PascalCase (`StateNode.tsx`, `TransitionEditor.tsx`)
- Hooks: camelCase with `use` prefix (`useSimulation.ts`, useMachineStore.ts)
- Utilities: camelCase (`formatTransitionLabel.ts`)
- Constants: UPPER_SNAKE_CASE (`MAX_NODES_PER_CANVAS`)
- Types/Interfaces: PascalCase (`StateMachine`, `Transition`)
- Files: kebab-case for non-component files (`validation-engine.ts`)

## Error Handling

- Validate imported JSON configurations; never trust user-provided files
- Wrap file parse operations in try/catch; show user-friendly error messages
- No silent failures; every caught error surfaces feedback or a recovery action
- Server Actions/API routes return structured error responses (never raw stack traces)

## Reusability

- Extract repeated UI patterns into shared components
- Extract repeated logic into custom hooks or utilities
- Prefer composition over inheritance
- Document reusable components in `context/ui-registry.md`

## Separation of Concerns

- UI components handle presentation only; business logic lives in hooks/services
- Validation engine is a pure function module (no React dependency)
- Persistence adapter abstracts localStorage behind a small interface
- Graph visualization logic isolated behind a canvas/renderer abstraction

## Server and Client Component Boundaries

| Concern | Server Component | Client Component |
|---------|-----------------|------------------|
| Layout/shell | ✓ | |
| Static docs/markdown | ✓ | |
| Graph canvas / interactivity | | ✓ |
| Simulator controls | | ✓ |
| Theme toggle | | ✓ |
| Import/export file handling | | ✓ |
| Data types / validation | ✓ (shared) | ✓ (shared) |

Shared modules (no `'use client'`) importable from both.

## Code Quality Requirements

- ESLint passes with zero errors (`npm run lint`)
- Next.js build passes (`npm run build`)
- TypeScript strict mode passes
- No `any` without justification
- All user-facing strings ready for future i18n (no hardcoded English where avoidable)
