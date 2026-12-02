'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, ReactElement } from 'react';
import type { StateMachine } from '@/lib/state-machine';
import { exportToMermaid, exportToXState } from '@/lib/exporters';
import { validateMachineShape } from '@/lib/persistence';

export interface ImportExportPanelProps {
  machine: StateMachine;
  onSave: (machine: StateMachine) => void;
}

type ExportFormatTab = 'json' | 'mermaid' | 'xstate';

const FORMAT_TABS: Array<{ id: ExportFormatTab; label: string }> = [
  { id: 'json', label: 'JSON' },
  { id: 'mermaid', label: 'Mermaid' },
  { id: 'xstate', label: 'XState' },
];

const buttonBase =
  'inline-flex items-center justify-center gap-[var(--space-2)] rounded-[var(--radius-md)] border border-solid min-h-11 h-[var(--size-button-height)] px-[var(--space-4)] py-[var(--space-2)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] active:scale-[0.99]';

const primaryButton = `${buttonBase} border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] text-[var(--background)] hover:bg-[var(--color-accent-hover)] focus-visible:ring-[var(--color-accent-primary)]`;

const secondaryButtonLabel = `${buttonBase} border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)] hover:bg-[var(--color-accent-soft)] focus-within:ring-2 focus-within:ring-offset-2 ring-offset-[var(--color-surface-elevated)] focus-within:ring-[var(--color-accent-primary)]`;

/** Bento card for importing/exporting JSON and copying Mermaid or XState definitions. */
export function ImportExportPanel({ machine, onSave }: ImportExportPanelProps): ReactElement {
  const [activeTab, setActiveTab] = useState<ExportFormatTab>('json');
  const [importError, setImportError] = useState<string | null>(null);
  const [copiedFormat, setCopiedFormat] = useState<'json' | 'mermaid' | 'xstate' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const jsonCode = useMemo<string>(() => JSON.stringify(machine, null, 2), [machine]);
  const mermaidCode = useMemo<string>(() => exportToMermaid(machine), [machine]);
  const xstateCode = useMemo<string>(() => exportToXState(machine), [machine]);

  const handleSelectTab = useCallback((tab: ExportFormatTab): void => {
    setActiveTab(tab);
    setCopiedFormat(null);
  }, []);

  const handleExportJson = useCallback((): void => {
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

  const handleCopy = useCallback(
    async (text: string, format: 'json' | 'mermaid' | 'xstate'): Promise<void> => {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
        }
        setCopiedFormat(format);
        if (copyTimerRef.current !== null) {
          clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = setTimeout(() => {
          setCopiedFormat(null);
        }, 2000);
      } catch {
        // Clipboard API may be unavailable or denied; ignore without throwing.
      }
    },
    [],
  );

  return (
    <section
      role="region"
      aria-label="Import / export"
      className="flex flex-col gap-[var(--space-4)] p-[var(--space-4)] rounded-[var(--radius-lg)] border border-solid border-[var(--color-border)] bg-[var(--color-surface-elevated)] shadow-[var(--shadow-sm)]"
    >
      <div className="flex flex-col gap-[var(--space-3)]">
        <h2 className="text-[var(--font-size-heading-md)] font-semibold text-[var(--color-text-primary)]">
          Import / Export
        </h2>

        <div
          role="tablist"
          aria-label="Export format"
          className="grid grid-cols-3 gap-[var(--space-1)] rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] p-[var(--space-1)]"
        >
          {FORMAT_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectTab(tab.id)}
                className={`min-h-11 rounded-[var(--radius-sm)] px-[var(--space-2)] py-[var(--space-2)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)] ${
                  isSelected
                    ? 'bg-[var(--color-surface-elevated)] text-[var(--color-text-primary)] shadow-[var(--shadow-sm)] border border-solid border-[var(--color-border)]'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-solid border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'json' && (
        <div role="tabpanel" aria-label="JSON" className="flex flex-col gap-[var(--space-3)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--space-2)]">
            <button type="button" className={primaryButton} onClick={handleExportJson}>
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
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export JSON
            </button>
            <label className={secondaryButtonLabel}>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImport}
                className="sr-only"
              />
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
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Import JSON
            </label>
          </div>

          <pre
            aria-label="JSON export preview"
            className="max-h-52 overflow-auto rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] p-[var(--space-3)] font-mono text-[var(--font-size-caption)] text-[var(--color-text-primary)] whitespace-pre"
          >
            <code>{jsonCode}</code>
          </pre>
          <button
            type="button"
            className={secondaryButtonLabel}
            onClick={() => {
              void handleCopy(jsonCode, 'json');
            }}
          >
            {copiedFormat === 'json' ? 'Copied!' : 'Copy JSON'}
          </button>

          {importError !== null && (
            <div
              role="alert"
              aria-live="assertive"
              className="flex items-start gap-[var(--space-2)] p-[var(--space-3)] rounded-[var(--radius-md)] border border-solid border-[var(--color-error)] bg-[var(--color-surface)] text-[var(--color-error)]"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 flex-shrink-0 mt-[var(--space-1)]"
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
              <div className="flex flex-col gap-[var(--space-2)]">
                <p className="text-[var(--font-size-body-sm)] font-medium">{importError}</p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex items-center justify-center gap-[var(--space-1)] rounded-[var(--radius-sm)] border border-solid border-[var(--color-error)] min-h-11 h-[var(--size-button-height)] px-[var(--space-3)] text-[var(--font-size-caption)] font-medium text-[var(--color-error)] hover:bg-[var(--color-error)] hover:text-[var(--background)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface)] focus-visible:ring-[var(--color-error)]"
                >
                  Try again
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'mermaid' && (
        <div role="tabpanel" aria-label="Mermaid" className="flex flex-col gap-[var(--space-3)]">
          <pre
            aria-label="Mermaid export preview"
            className="max-h-56 overflow-auto rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] p-[var(--space-3)] font-mono text-[var(--font-size-code)] text-[var(--color-text-primary)] whitespace-pre"
          >
            <code>{mermaidCode}</code>
          </pre>
          <button
            type="button"
            className={primaryButton}
            onClick={() => {
              void handleCopy(mermaidCode, 'mermaid');
            }}
          >
            {copiedFormat === 'mermaid' ? 'Copied!' : 'Copy Mermaid'}
          </button>
        </div>
      )}

      {activeTab === 'xstate' && (
        <div role="tabpanel" aria-label="XState" className="flex flex-col gap-[var(--space-3)]">
          <pre
            aria-label="XState export preview"
            className="max-h-56 overflow-auto rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] p-[var(--space-3)] font-mono text-[var(--font-size-code)] text-[var(--color-text-primary)] whitespace-pre"
          >
            <code>{xstateCode}</code>
          </pre>
          <button
            type="button"
            className={primaryButton}
            onClick={() => {
              void handleCopy(xstateCode, 'xstate');
            }}
          >
            {copiedFormat === 'xstate' ? 'Copied!' : 'Copy XState'}
          </button>
        </div>
      )}
    </section>
  );
}
