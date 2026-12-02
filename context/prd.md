# State Lens — Product Requirements Document (PRD)

**Version:** 1.0  
**Last updated:** 2026-12-02  
**Status:** Draft — Phase 6 Pre-Deployment

---

## 1. Overview

**Product:** State Lens  
**Purpose:** An interactive state machine visualizer and simulator for software developers.  
**Audience:** Frontend developers, backend developers, software engineering students, developers learning state management, engineers designing application workflows.  
**Platform:** Web (Next.js 16.4.6 App Router, React 19.3.0, TypeScript strict, Tailwind 4.3.3)  
**Persistence:** Local browser storage (localStorage) only. No backend, no auth, no paid APIs.

---

## 2. Goals

- Allow users to visually design finite state machines (states, transitions, initial/final markers)
- Simulate state transitions interactively
- Validate state machines (missing initial state, invalid transitions, unreachable states, dead-end states)
- Import/export state machines as JSON
- Persist machines to localStorage with restore-on-refresh
- Provide a professional developer-tool interface (light/dark themes, keyboard accessible, responsive)

---

## 3. Non-Goals (out of scope for v1)

- User accounts / authentication
- Backend API or cloud sync
- Real-time collaboration
- Paid APIs or paid features
- Mobile native apps

---

## 4. User Stories

### 4.1 Create a state machine
- As a developer, I can add states to the canvas so I can model my state machine.
- As a developer, I can connect states with transitions so I can model state flow.
- As a developer, I can set an initial state and final states so my machine is well-formed.

### 4.2 Edit a state machine
- As a developer, I can edit a state's label, position, and initial/final flags.
- As a developer, I can edit a transition's label.
- As a developer, I can delete a selected state or transition.

### 4.3 Simulate
- As a developer, I can trigger transitions from the current state so I can see the machine in action.
- As a developer, I can see which state is current (highlighted in the canvas and simulator panel).
- As a developer, I can reset the simulation to the initial state.

### 4.4 Validate
- As a developer, I see validation issues (missing initial state, invalid transitions, unreachable states, dead-end states) displayed inline.
- As a developer, I see a success state when there are no validation issues.

### 4.5 Persist
- As a developer, my machine is saved to localStorage automatically.
- As a developer, my machine is restored on page refresh.

### 4.6 Import/Export
- As a developer, I can export my machine as a JSON file.
- As a developer, I can import a JSON file, which validates before loading.

### 4.7 Accessibility
- As a keyboard user, I can navigate and operate all controls (Tab, Enter, Space, Escape, Delete, Ctrl+Z, Ctrl+Y).
- As a screen reader user, all interactive elements have ARIA labels.
- As a low-vision user, the app supports light/dark themes with sufficient contrast.

### 4.8 Responsive
- As a mobile user, the side panels stack or collapse into a drawer.
- As a desktop user, the layout uses the full width with side panels.

---

## 5. Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01 | Add a new state to the canvas via the "Add State" toolbar button | P0 |
| FR-02 | Connect two states with a transition via drag/connect in React Flow | P0 |
| FR-03 | Edit a state's label, x/y position, isInitial, isFinal via StateForm dialog | P0 |
| FR-04 | Edit a transition's label via TransitionForm dialog | P0 |
| FR-05 | Delete a selected state or transition via "Delete Selected" button or Delete/Backspace key | P0 |
| FR-06 | Set a state as initial via the "Initial" mode toggle | P0 |
| FR-07 | Set a state as final via the "Final" mode toggle | P0 |
| FR-08 | Trigger transitions from the current state via simulator buttons | P0 |
| FR-09 | Reset simulation to initial state | P0 |
| FR-10 | Highlight the current state in the canvas (isCurrent flag) | P0 |
| FR-11 | Display validation issues inline with severity badges | P0 |
| FR-12 | Display "No validation issues found" success state when no issues exist | P1 |
| FR-13 | Auto-save machine to localStorage on every change | P0 |
| FR-14 | Restore machine from localStorage on page refresh | P0 |
| FR-15 | Export machine as JSON file download | P0 |
| FR-16 | Import JSON file with validation before loading | P0 |
| FR-17 | Support light/dark theme toggle | P0 |
| FR-18 | Keyboard navigation: Tab, Enter, Space, Escape, Delete, Ctrl+Z, Ctrl+Y | P0 |
| FR-19 | ARIA labels on all interactive elements | P0 |
| FR-20 | Responsive layout (mobile drawer, desktop side panels) | P0 |

---

## 6. Non-Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR-01 | TypeScript strict mode, no `any` | P0 |
| NFR-02 | Build passes (`npm run build`, zero errors) | P0 |
| NFR-03 | Lint passes (`npm run lint`, zero errors in src/) | P0 |
| NFR-04 | Tests pass (`npm test`, all suites) | P0 |
| NFR-05 | All colors use design tokens (`var(--color-*)`), no hardcoded hex | P0 |
| NFR-06 | Minimum 44px touch targets | P0 |
| NFR-07 | Security headers configured (CSP, X-Frame-Options, etc.) | P0 |
| NFR-08 | Schema validation on localStorage load and import | P0 |
| NFR-09 | No silent failures (errors surface user-friendly feedback) | P0 |

---

## 7. Phase 6 Acceptance Criteria (Deployment Readiness)

- [ ] All P0 functional requirements implemented and tested
- [ ] Build passes with zero errors
- [ ] Lint passes with zero errors in src/
- [ ] All 32+ tests pass
- [ ] Security audit: no Critical/High findings
- [ ] JSM review: Layer 3 production readiness PASS
- [ ] metadataBase set in layout metadata
- [ ] Persistence restores state on refresh
- [ ] StateForm and TransitionForm dialogs functional
- [ ] Add State / Delete Selected / Initial / Final toggles functional
- [ ] Duplicate save removed (single source of truth)
- [ ] Unused variables removed

---

## 8. Data Model

```
StateMachine {
  id: string
  name: string
  states: State[]
  transitions: Transition[]
  initialStateId: string | null
  createdAt: number
  updatedAt: number
}

State {
  id: string
  label: string
  x: number
  y: number
  isInitial: boolean
  isFinal: boolean
}

Transition {
  id: string
  sourceId: string
  targetId: string
  label: string
}

ValidationIssue {
  type: 'missing-initial-state' | 'unreachable-state' | 'invalid-transition' | 'dead-end-state'
  message: string
  referenceId: string
}
```

---

## 9. Component Architecture

- **Server components:** layout.tsx (RootLayout), Header (partially), static docs
- **Client components:** page.tsx, Canvas, StateNode, TransitionEdge, Shell, Header, ThemeToggle, EmptyState, EditorControls, StateForm, TransitionForm, SimulatorPanel, ValidationPanel, ImportExportPanel
- **Shared modules (no 'use client'):** state-machine.ts (types + validation), persistence.ts (localStorage adapter)
- **Hooks:** useSelection, useUndoRedo, useFocusTrap, useSimulation

---

## 10. Deployment Target

- **Platform:** Vercel
- **Build command:** `npm run build`
- **Install command:** `npm install`
- **Output:** Static prerendered pages (App Router)