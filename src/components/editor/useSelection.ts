import { useCallback, useState } from 'react';

export type SelectionKind = 'node' | 'edge';

export interface Selection {
  id: string;
  kind: SelectionKind;
}

export interface UseSelectionReturn {
  selectedId: string | null;
  selectedKind: SelectionKind | null;
  selection: Selection | null;
  select: (id: string, kind: SelectionKind) => void;
  deselect: () => void;
  clear: () => void;
  isSelected: (id: string, kind: SelectionKind) => boolean;
}

export function useSelection(): UseSelectionReturn {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedKind, setSelectedKind] = useState<SelectionKind | null>(null);

  const select = useCallback((id: string, kind: SelectionKind) => {
    setSelectedId(id);
    setSelectedKind(kind);
  }, []);

  const deselect = useCallback(() => {
    setSelectedId(null);
    setSelectedKind(null);
  }, []);

  const clear = useCallback(() => {
    setSelectedId(null);
    setSelectedKind(null);
  }, []);

  const isSelected = useCallback(
    (id: string, kind: SelectionKind) => selectedId === id && selectedKind === kind,
    [selectedId, selectedKind],
  );

  const selection = selectedId === null ? null : { id: selectedId, kind: selectedKind! };

  return { selectedId, selectedKind, selection, select, deselect, clear, isSelected };
}
