# State Lens — Build Plan

## Development Phases

| Phase | Name | Deliverables | Dependencies | Acceptance Criteria |
|-------|------|-------------|--------------|---------------------|
| 0 | Project initialization | Next.js app, AGENTS.md, 9 context files, JSM skills | None | Phase 0 acceptance criteria verified |
| 1 | Architecture and technical planning | Final architecture decision, graph library selection, type schemas | Phase 0 complete | Architecture reviewed and approved |
| 2 | Main UI and graph editor | Layout, canvas, state nodes, transitions, editor controls | Phase 1 complete | Editor creates/connects/deletes states and transitions |
| 3 | State simulation engine | Simulator controls, current-state tracking, transition triggering | Phase 2 complete | Simulator runs transitions, shows current state |
| 4 | Validation and import/export | Validation engine, JSON export/import, malformed file handling | Phase 3 complete | Validation detects issues; import/export round-trips |
| 5 | Testing and responsive optimization | E2E tests, mobile layout, accessibility audit | Phase 4 complete | App responsive, accessible, tested |
| 6 | Final review and deployment readiness | Phase review, build/lint pass, deploy prep | Phase 5 complete | Production build succeeds, ready to deploy |

## Phase Boundaries

- Do not start Phase N+1 until Phase N acceptance criteria are verified and developer approves.
- Each phase updates `context/progress-tracker.md`.
- `/remember save` at end of each phase; `/remember restore` at start of next.

## Phase Approval Requirements

After each phase:
1. Test and verify acceptance criteria.
2. Update `context/progress-tracker.md`.
3. Mark phase complete with `[x]` only when verified.
4. Generate concise completion report.
5. Explain what the next phase will accomplish.
6. STOP and ask the developer for permission.

## Dependencies (External)

- Next.js 16.4.6 (App Router, Turbopack)
- React 19.3.0
- Tailwind CSS 4.3.3
- Graph visualization library (TBD in Phase 1)
- localStorage (persistence, no external dependency)

## Phase 0 Acceptance Criteria

- [ ] Next.js project successfully initialized
- [ ] Correct Next.js version installed (16.4.6)
- [ ] TypeScript configured
- [ ] Tailwind configured
- [ ] ESLint configured
- [ ] Initial build succeeds
- [ ] JSM repository inspected
- [ ] Skills installed or integration limitations documented
- [ ] AGENTS.md created
- [ ] All nine context files created
- [ ] Mandatory reading order documented
- [ ] Progress tracker initialized
- [ ] Build plan documented
- [ ] No unnecessary application features implemented
- [ ] Developer instructions and phase approval rules documented
