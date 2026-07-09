import { useCallback } from 'react';
import type {
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';

interface UseDragSortOptions<T> {
  items: T[];
  idAccessor: (item: T) => string | number;
}

interface UseDragSortReturn {
  handleDragStart: (event: DragStartEvent) => void;
  handleDragEnd: (event: DragEndEvent) => void;
  handleDragOver: (event: DragOverEvent) => void;
}

export function useDragSort<T>(
  items: T[],
  onReorder: (reordered: T[]) => void,
  options?: UseDragSortOptions<T>,
): UseDragSortReturn {
  const handleDragStart = useCallback((_event: DragStartEvent) => {
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;

      if (!over || active.id === over.id) {
        return;
      }

      const oldIndex = items.findIndex((item) => {
        if (options?.idAccessor) {
          return String(options.idAccessor(item)) === String(active.id);
        }
        return false;
      });

      const newIndex = items.findIndex((item) => {
        if (options?.idAccessor) {
          return String(options.idAccessor(item)) === String(over.id);
        }
        return false;
      });

      if (oldIndex === -1 || newIndex === -1) {
        return;
      }

      const reordered = arrayMove([...items], oldIndex, newIndex);
      onReorder(reordered);
    },
    [items, onReorder, options],
  );

  const handleDragOver = useCallback((_event: DragOverEvent) => {
  }, []);

  return { handleDragStart, handleDragEnd, handleDragOver };
}
