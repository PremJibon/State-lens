'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { ThemeToggle } from '@/components/theme-toggle/ThemeToggle';
import type { StoredMachineMeta } from '@/lib/persistence';

export interface HeaderProps {
  machineName?: string;
  onRenameMachine?: (name: string) => void;
  stateCount?: number;
  validationIssueCount?: number;
  validationErrorCount?: number;
  onOpenValidation?: () => void;
  onOpenExamples?: () => void;
  savedMachines?: StoredMachineMeta[];
  activeMachineId?: string;
  onSelectMachine?: (id: string) => void;
  onNewMachine?: () => void;
  onDeleteMachine?: (id: string) => void;
  onMenuToggle?: () => void;
}

const focusRingClass =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]';

function BrandMark(): ReactElement {
  return (
    <svg
      aria-hidden="true"
      className="h-7 w-7 shrink-0 text-[var(--color-accent-primary)]"
      viewBox="0 0 28 28"
      fill="none"
    >
      <rect
        x="2"
        y="2"
        width="24"
        height="24"
        rx="6"
        className="fill-[var(--color-accent-soft)] stroke-[var(--color-accent-primary)]"
        strokeWidth="1.5"
      />
      <circle
        cx="9.5"
        cy="14"
        r="2.75"
        className="fill-[var(--color-state-initial-accent)]"
      />
      <circle
        cx="18.5"
        cy="9.5"
        r="2.5"
        className="fill-[var(--color-accent-primary)]"
      />
      <circle
        cx="18.5"
        cy="18.5"
        r="2.5"
        className="fill-[var(--color-state-current-accent)]"
      />
      <path
        d="M12 12.8L16 10.6M12 15.2L16 17.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Header({
  machineName,
  onRenameMachine,
  stateCount = 0,
  validationIssueCount = 0,
  validationErrorCount = 0,
  onOpenValidation,
  onOpenExamples,
  savedMachines,
  activeMachineId,
  onSelectMachine,
  onNewMachine,
  onDeleteMachine,
  onMenuToggle,
}: HeaderProps): ReactElement {
  const displayName = machineName?.trim() ? machineName : 'Untitled Machine';
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(displayName);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const switcherContainerRef = useRef<HTMLDivElement>(null);
  const switcherTriggerRef = useRef<HTMLButtonElement>(null);
  const switcherMenuId = useId();

  useEffect(() => {
    if (isEditingName) {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }
  }, [isEditingName]);

  useEffect(() => {
    if (!switcherOpen) return;

    const handlePointerDown = (event: PointerEvent): void => {
      const container = switcherContainerRef.current;
      if (container && !container.contains(event.target as Node)) {
        setSwitcherOpen(false);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setSwitcherOpen(false);
        switcherTriggerRef.current?.focus({ preventScroll: true });
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return (): void => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [switcherOpen]);

  const startEditingName = useCallback((): void => {
    if (!onRenameMachine) return;
    setDraftName(displayName);
    setIsEditingName(true);
  }, [displayName, onRenameMachine]);

  const commitRename = useCallback((): void => {
    const trimmed = draftName.trim();
    if (onRenameMachine && trimmed.length > 0 && trimmed !== displayName) {
      onRenameMachine(trimmed);
    }
    setIsEditingName(false);
  }, [displayName, draftName, onRenameMachine]);

  const cancelRename = useCallback((): void => {
    setDraftName(displayName);
    setIsEditingName(false);
  }, [displayName]);

  const handleNameKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>): void => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commitRename();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        cancelRename();
      }
    },
    [cancelRename, commitRename],
  );

  const hasSwitcher =
    savedMachines !== undefined ||
    onSelectMachine !== undefined ||
    onNewMachine !== undefined;

  const isBlankCanvas = stateCount === 0;
  const effectiveIssueCount = Math.max(validationIssueCount, validationErrorCount);
  const hasErrors = !isBlankCanvas && validationErrorCount > 0;
  const hasIssues = !isBlankCanvas && effectiveIssueCount > 0;

  const validationLabel = isBlankCanvas
    ? 'Empty'
    : hasIssues
      ? `${effectiveIssueCount} ${effectiveIssueCount === 1 ? 'issue' : 'issues'}`
      : 'Valid';

  const validationToneClass = isBlankCanvas
    ? 'border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)]'
    : hasErrors
      ? 'border-[var(--color-error)] bg-[var(--color-state-final)] text-[var(--color-error)]'
      : hasIssues
        ? 'border-[var(--color-warning)] bg-[var(--color-surface-elevated)] text-[var(--color-warning)]'
        : 'border-[var(--color-state-initial-accent)] bg-[var(--color-state-initial)] text-[var(--color-success)]';

  return (
    <header className="relative z-40 shrink-0 h-[var(--size-header-height)] bg-[var(--color-surface-glass)] backdrop-blur-md border-b border-[var(--color-border)] shadow-[var(--shadow-sm)] flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-4">
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
        {onMenuToggle ? (
          <button
            type="button"
            aria-label="Open workspace sidebar"
            onClick={onMenuToggle}
            className={`md:hidden h-11 w-11 shrink-0 rounded-[var(--radius-md)] inline-flex items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-accent-soft)] transition-colors motion-reduce:transition-none cursor-pointer ${focusRingClass}`}
          >
            <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        ) : null}

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <BrandMark />
          <div className="flex items-baseline gap-2">
            <h1 className="font-bold text-[var(--font-size-body)] sm:text-[var(--font-size-body-lg)] tracking-tight text-[var(--color-text-primary)] whitespace-nowrap">
              State Lens
            </h1>
            <span className="hidden lg:inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-0.5 text-[var(--font-size-caption)] font-medium text-[var(--color-text-muted)]">
              FSM Studio
            </span>
          </div>
        </div>

        <span
          aria-hidden="true"
          className="hidden sm:block h-6 w-px bg-[var(--color-border-strong)] shrink-0"
        />

        <div className="hidden sm:flex items-center gap-1.5 min-w-0">
          {isEditingName ? (
            <input
              ref={nameInputRef}
              type="text"
              aria-label="Machine name"
              value={draftName}
              onChange={(event): void => setDraftName(event.target.value)}
              onBlur={commitRename}
              onKeyDown={handleNameKeyDown}
              maxLength={120}
              className={`h-11 w-36 sm:w-44 md:w-56 rounded-[var(--radius-md)] border border-[var(--color-accent-primary)] bg-[var(--color-surface-elevated)] px-3 text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-primary)] ${focusRingClass}`}
            />
          ) : onRenameMachine ? (
            <button
              type="button"
              onClick={startEditingName}
              aria-label={`Rename machine: ${displayName}`}
              title="Click to rename machine"
              className={`hidden sm:inline-flex group h-11 max-w-[11rem] md:max-w-[15rem] rounded-[var(--radius-md)] px-2.5 items-center gap-1.5 border border-transparent hover:border-[var(--color-border)] hover:bg-[var(--color-surface-elevated)] text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-primary)] transition-colors motion-reduce:transition-none cursor-pointer ${focusRingClass}`}
            >
              <span className="truncate">{displayName}</span>
              <svg
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] group-hover:text-[var(--color-accent-primary)]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
            </button>
          ) : (
            <span className="hidden sm:inline max-w-[11rem] md:max-w-[15rem] truncate px-2 text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-secondary)]">
              {displayName}
            </span>
          )}

          {hasSwitcher ? (
            <div ref={switcherContainerRef} className="relative">
              <button
                ref={switcherTriggerRef}
                type="button"
                aria-haspopup="true"
                aria-expanded={switcherOpen}
                aria-controls={switcherMenuId}
                aria-label="Switch saved machine"
                onClick={(): void => setSwitcherOpen((prev) => !prev)}
                className={`h-11 px-2.5 rounded-[var(--radius-md)] inline-flex items-center gap-1.5 border border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--font-size-caption)] font-medium text-[var(--color-text-secondary)] shadow-[var(--shadow-sm)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)] transition-colors motion-reduce:transition-none cursor-pointer ${focusRingClass}`}
              >
                <span className="hidden lg:inline">Machines</span>
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-[var(--radius-sm)] bg-[var(--color-surface)] text-[var(--color-text-muted)] font-mono">
                  {savedMachines?.length ?? 0}
                </span>
                <svg
                  aria-hidden="true"
                  className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform motion-reduce:transition-none ${switcherOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {switcherOpen ? (
                <div
                  id={switcherMenuId}
                  role="region"
                  aria-label="Saved machines"
                  className="absolute left-0 top-full mt-2 w-72 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] shadow-[var(--shadow-lg)] p-2 z-50"
                >
                  <div className="px-2 py-1.5 text-[var(--font-size-caption)] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Saved Machines
                  </div>

                  {savedMachines && savedMachines.length > 0 ? (
                    <ul className="max-h-64 overflow-y-auto flex flex-col gap-1 my-1">
                      {savedMachines.map((meta) => {
                        const isActive = meta.id === activeMachineId;
                        return (
                          <li key={meta.id} className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(): void => {
                                onSelectMachine?.(meta.id);
                                setSwitcherOpen(false);
                              }}
                              aria-current={isActive ? 'true' : undefined}
                              className={`flex-1 min-w-0 h-11 px-2.5 rounded-[var(--radius-md)] inline-flex items-center justify-between gap-2 text-left text-[var(--font-size-body-sm)] transition-colors motion-reduce:transition-none cursor-pointer ${
                                isActive
                                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-primary)] font-semibold'
                                  : 'text-[var(--color-text-primary)] hover:bg-[var(--color-surface)]'
                              } ${focusRingClass}`}
                            >
                              <span className="truncate">{meta.name || 'Untitled Machine'}</span>
                              {isActive ? (
                                <span className="shrink-0 text-[var(--font-size-caption)] font-medium px-1.5 py-0.5 rounded-[var(--radius-sm)] bg-[var(--color-surface-elevated)] text-[var(--color-accent-primary)]">
                                  Active
                                </span>
                              ) : null}
                            </button>
                            {!isActive && onDeleteMachine ? (
                              <button
                                type="button"
                                aria-label={`Delete ${meta.name || 'Untitled Machine'}`}
                                onClick={(): void => {
                                  onDeleteMachine(meta.id);
                                }}
                                className={`h-11 w-11 shrink-0 rounded-[var(--radius-md)] inline-flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-error)] hover:bg-[var(--color-state-final)] transition-colors motion-reduce:transition-none cursor-pointer ${focusRingClass}`}
                              >
                                <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </button>
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="px-2.5 py-3 text-[var(--font-size-body-sm)] text-[var(--color-text-muted)]">
                      No saved machines yet.
                    </p>
                  )}

                  {onNewMachine ? (
                    <div className="pt-1.5 mt-1 border-t border-[var(--color-border)]">
                      <button
                        type="button"
                        onClick={(): void => {
                          onNewMachine();
                          setSwitcherOpen(false);
                        }}
                        className={`w-full h-11 px-3 rounded-[var(--radius-md)] inline-flex items-center justify-center bg-[var(--color-accent-soft)] text-[var(--color-accent-primary)] hover:bg-[var(--color-accent-primary)] hover:text-[var(--color-background)] text-[var(--font-size-body-sm)] font-medium transition-colors motion-reduce:transition-none cursor-pointer ${focusRingClass}`}
                      >
                        <span>+ New Machine</span>
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {onOpenExamples ? (
          <button
            type="button"
            onClick={onOpenExamples}
            aria-label="Open example templates"
            className={`h-11 w-11 sm:w-auto sm:px-3 rounded-[var(--radius-md)] inline-flex items-center justify-center gap-2 border border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-text-primary)] shadow-[var(--shadow-sm)] hover:border-[var(--color-accent-primary)] hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent-primary)] text-[var(--font-size-body-sm)] font-medium transition-colors motion-reduce:transition-none cursor-pointer ${focusRingClass}`}
          >
            <svg aria-hidden="true" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"
              />
            </svg>
            <span className="hidden sm:inline">Examples</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={onOpenValidation}
          disabled={!onOpenValidation}
          aria-label={`Validation status: ${validationLabel}. ${onOpenValidation ? 'Open validation details' : ''}`}
          className={`h-11 px-3 rounded-[var(--radius-full)] inline-flex items-center gap-1.5 border text-[var(--font-size-caption)] font-semibold transition-colors motion-reduce:transition-none ${validationToneClass} ${
            onOpenValidation ? 'cursor-pointer hover:opacity-90' : 'cursor-default'
          } ${focusRingClass}`}
        >
          {hasErrors ? (
            <svg aria-hidden="true" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          ) : hasIssues ? (
            <svg aria-hidden="true" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          ) : (
            <svg aria-hidden="true" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          )}
          <span className="whitespace-nowrap">{validationLabel}</span>
        </button>

        <ThemeToggle />
      </div>
    </header>
  );
}
