'use client';

import { useCallback, useRef, useState } from 'react';
import type { ChangeEvent, ReactElement } from 'react';
import type { StateMachine } from '@/lib/state-machine';
import { validateMachineShape } from '@/lib/persistence';

export interface ImportExportPanelProps {
  machine: StateMachine;
  onSave: (machine: StateMachine) => void;
}

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] px-4 py-2 h-[var(--size-button-height)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)]';

const buttonDefault = `${buttonBase} bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-accent-primary)] hover:text-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]`;

export function ImportExportPanel({ machine, onSave }: ImportExportPanelProps): ReactElement {
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = useCallback((): void => {
    const json = JSON.stringify(machine, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${machine.name.replace(/\s+/g, '-').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [machine]);

  const handleImport = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      const file = event.target.files?.[0];
      if (!file) return;
      setImportError(null);
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result as string);
          if (!validateMachineShape(parsed)) {
            setImportError('Invalid machine file format.');
            return;
          }
          onSave(parsed);
        } catch {
          setImportError('Failed to parse machine file.');
        }
      };
      reader.onerror = () => {
        setImportError('Failed to read file.');
      };
      reader.readAsText(file);
      event.target.value = '';
    },
    [onSave],
  );

  const handleRetry = useCallback((): void => {
    setImportError(null);
    fileInputRef.current?.click();
  }, []);

  return (
    <section
      role="region"
      aria-label="Import / export"
      className="flex flex-col gap-[var(--space-4)] p-[var(--space-6)] rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-md)]"
    >
      <h2 className="text-[var(--font-size-heading-md)] font-semibold text-[var(--color-text-primary)]">
        Import / Export
      </h2>
      <div className="flex flex-col gap-[var(--space-3)]">
        <button type="button" className={buttonDefault} onClick={handleExport}>
          Export JSON
        </button>
        <label className="flex items-center gap-[var(--space-2)] text-[var(--font-size-body-sm)] text-[var(--color-text-secondary)]">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="sr-only"
          />
          Import JSON
        </label>
      </div>
      {importError !== null && (
        <div role="alert" aria-live="assertive" className="flex items-start gap-[var(--space-2)] p-[var(--space-3)] rounded-[var(--radius-md)] border border-solid border-[var(--color-error)] bg-[var(--color-error)]/10 text-[var(--color-error)]">
          <svg
            aria-hidden="true"
            className="h-4 w-4 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <div className="flex flex-col gap-[var(--space-1)]">
            <p className="text-[var(--font-size-body-sm)]">{importError}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-[var(--space-1)] rounded-[var(--radius-sm)] border border-solid border-[var(--color-error)] h-[var(--size-button-height)] px-[var(--space-2)] text-[var(--font-size-caption)] font-medium text-[var(--color-error)] hover:bg-[var(--color-error)] hover:text-[var(--color-background)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-error)]"
            >
              Try again
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
