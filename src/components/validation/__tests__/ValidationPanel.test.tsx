import { fireEvent, render, screen } from '@testing-library/react';
import type { ValidationIssue } from '@/lib/state-machine';
import { ValidationPanel } from '../ValidationPanel';

const buildIssue = (overrides: Partial<ValidationIssue> = {}): ValidationIssue => ({
  type: 'missing-initial-state',
  message: 'No initial state is defined.',
  referenceId: 'machine-1',
  ...overrides,
});

describe('ValidationPanel', () => {
  test('returns null when issues array is empty', () => {
    render(<ValidationPanel issues={[]} />);
    const result = screen.queryByRole('region', { name: 'Validation issues' });
    expect(result).toBeNull();
  });

  test('renders each issue with type badge and message', () => {
    const issues: ValidationIssue[] = [
      buildIssue({
        type: 'missing-initial-state',
        message: 'No initial state is defined.',
        referenceId: 'machine-1',
      }),
      buildIssue({
        type: 'unreachable-state',
        message: 'State "Orphan" is unreachable from the initial state.',
        referenceId: 'orphan',
      }),
    ];
    render(<ValidationPanel issues={issues} />);
    expect(screen.getByRole('region', { name: 'Validation issues' })).toBeTruthy();
    expect(screen.getByText('No initial state is defined.')).toBeTruthy();
    expect(screen.getByText('State "Orphan" is unreachable from the initial state.')).toBeTruthy();
    expect(screen.getByText('Missing initial state')).toBeTruthy();
    expect(screen.getByText('Unreachable state')).toBeTruthy();
  });

  test('renders error severity for missing-initial-state and invalid-transition', () => {
    const issues: ValidationIssue[] = [
      buildIssue({ type: 'missing-initial-state' }),
      buildIssue({
        type: 'invalid-transition',
        message: 'Transition "t1" references unknown source state "x".',
        referenceId: 't1',
      }),
    ];
    render(<ValidationPanel issues={issues} />);
    const missingBadge = screen.getByText('Missing initial state');
    expect(missingBadge.getAttribute('aria-label')).toBe('Error: Missing initial state');
    const invalidBadge = screen.getByText('Invalid transition');
    expect(invalidBadge.getAttribute('aria-label')).toBe('Error: Invalid transition');
  });

  test('renders warning severity for unreachable-state and dead-end-state', () => {
    const issues: ValidationIssue[] = [
      buildIssue({
        type: 'unreachable-state',
        message: 'State "Orphan" is unreachable from the initial state.',
        referenceId: 'orphan',
      }),
      buildIssue({
        type: 'dead-end-state',
        message: 'State "Sink" is a dead end with no outgoing transitions.',
        referenceId: 'sink',
      }),
    ];
    render(<ValidationPanel issues={issues} />);
    const unreachableBadge = screen.getByText('Unreachable state');
    expect(unreachableBadge.getAttribute('aria-label')).toBe('Warning: Unreachable state');
    const deadEndBadge = screen.getByText('Dead end state');
    expect(deadEndBadge.getAttribute('aria-label')).toBe('Warning: Dead end state');
  });

  test('calls onSelectIssue when an issue button is clicked', () => {
    const issue = buildIssue({
      type: 'unreachable-state',
      message: 'State "Orphan" is unreachable from the initial state.',
      referenceId: 'orphan',
    });
    const onSelectIssue = jest.fn();
    render(<ValidationPanel issues={[issue]} onSelectIssue={onSelectIssue} />);

    fireEvent.click(screen.getByRole('button', { name: /Inspect Unreachable state/i }));
    expect(onSelectIssue).toHaveBeenCalledWith(issue);
  });
});
