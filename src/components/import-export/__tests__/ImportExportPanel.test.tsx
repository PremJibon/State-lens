import { fireEvent, render, screen } from '@testing-library/react';
import type { StateMachine } from '@/lib/state-machine';
import { ImportExportPanel } from '../ImportExportPanel';

const buildMachine = (overrides: Partial<StateMachine> = {}): StateMachine => ({
  id: 'm1',
  name: 'Test Machine',
  states: [],
  transitions: [],
  initialStateId: null,
  createdAt: 1000,
  updatedAt: 1000,
  ...overrides,
});

const getFileInput = (): HTMLInputElement => {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error('file input not found');
  return input;
};

describe('ImportExportPanel', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  test('renders Export and Import buttons', () => {
    render(<ImportExportPanel machine={buildMachine()} onSave={jest.fn()} />);
    expect(screen.getByText('Export JSON')).toBeTruthy();
    expect(screen.getByText('Import JSON')).toBeTruthy();
  });

  test('export downloads JSON', () => {
    const machine = buildMachine({ name: 'Test Machine' });
    const createObjectURLSpy = jest.fn(() => 'blob:fake-url');
    const revokeObjectURLSpy = jest.fn();
    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = createObjectURLSpy as typeof URL.createObjectURL;
    URL.revokeObjectURL = revokeObjectURLSpy as typeof URL.revokeObjectURL;
    let clickedAnchorHref = '';
    let clickedAnchorDownload = '';
    const clickSpy = jest
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        clickedAnchorHref = this.href;
        clickedAnchorDownload = this.download;
      });

    render(<ImportExportPanel machine={machine} onSave={jest.fn()} />);
    fireEvent.click(screen.getByText('Export JSON'));

    expect(createObjectURLSpy).toHaveBeenCalled();
    expect(clickedAnchorHref).toBe('blob:fake-url');
    expect(clickedAnchorDownload).toBe('test-machine.json');
    expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:fake-url');

    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    clickSpy.mockRestore();
  });

  const setupFileReader = (readerResult: string): void => {
    jest
      .spyOn(FileReader.prototype, 'readAsText')
      .mockImplementation(function (this: FileReader) {
        const reader = this as FileReader & { result?: string };
        Object.defineProperty(reader, 'result', {
          value: readerResult,
          writable: true,
          configurable: true,
        });
        reader.onload?.({ target: { result: readerResult } } as unknown as ProgressEvent<FileReader>);
      });
  };

  test('import reads file, validates, calls onSave with parsed valid machine', () => {
    const machine = buildMachine();
    const onSave = jest.fn(() => {});
    const readerResult = JSON.stringify(machine);
    setupFileReader(readerResult);

    render(<ImportExportPanel machine={buildMachine()} onSave={onSave} />);
    const file = new File([readerResult], 'machine.json', { type: 'application/json' });
    const input = getFileInput();
    Object.defineProperty(input, 'files', { value: [file], writable: true, configurable: true });
    fireEvent.change(input);

    expect(onSave).toHaveBeenCalledWith(machine);
  });

  test('import shows error on invalid JSON', () => {
    const onSave = jest.fn(() => {});
    const readerResult = '{ invalid json';
    setupFileReader(readerResult);

    render(<ImportExportPanel machine={buildMachine()} onSave={onSave} />);
    const file = new File([readerResult], 'machine.json', { type: 'application/json' });
    const input = getFileInput();
    Object.defineProperty(input, 'files', { value: [file], writable: true, configurable: true });
    fireEvent.change(input);

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Failed to parse machine file.')).toBeTruthy();
  });

  test('import shows error on invalid machine shape', () => {
    const onSave = jest.fn(() => {});
    const invalidMachine = { id: 123, name: 'Bad' };
    const readerResult = JSON.stringify(invalidMachine);
    setupFileReader(readerResult);

    render(<ImportExportPanel machine={buildMachine()} onSave={onSave} />);
    const file = new File([readerResult], 'machine.json', { type: 'application/json' });
    const input = getFileInput();
    Object.defineProperty(input, 'files', { value: [file], writable: true, configurable: true });
    fireEvent.change(input);

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Invalid machine file format.')).toBeTruthy();
  });

  test('retry button clears error and re-opens file input', () => {
    const onSave = jest.fn(() => {});
    const readerResult = '{ invalid json';
    setupFileReader(readerResult);

    render(<ImportExportPanel machine={buildMachine()} onSave={onSave} />);
    const file = new File([readerResult], 'machine.json', { type: 'application/json' });
    const input = getFileInput();
    Object.defineProperty(input, 'files', { value: [file], writable: true, configurable: true });
    const clickSpy = jest.spyOn(input, 'click');

    fireEvent.change(input);
    expect(screen.getByText('Failed to parse machine file.')).toBeTruthy();

    fireEvent.click(screen.getByText('Try again'));
    expect(screen.queryByText('Failed to parse machine file.')).toBeNull();
    expect(clickSpy).toHaveBeenCalled();

    clickSpy.mockRestore();
  });

  test('switches between Mermaid and XState export tabs', () => {
    const machine = buildMachine({
      states: [{ id: 'idle', label: 'Idle', x: 0, y: 0, isInitial: true, isFinal: false }],
      initialStateId: 'idle',
    });
    render(<ImportExportPanel machine={machine} onSave={jest.fn()} />);

    fireEvent.click(screen.getByRole('tab', { name: 'Mermaid' }));
    expect(screen.getByLabelText('Mermaid export preview').textContent).toContain('stateDiagram-v2');

    fireEvent.click(screen.getByRole('tab', { name: 'XState' }));
    expect(screen.getByLabelText('XState export preview').textContent).toContain('createMachine');
  });
});
