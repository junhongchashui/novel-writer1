import React, { useState, useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface OutlineContextMenuItem {
  label: string;
  onClick: () => void;
}

interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  items: OutlineContextMenuItem[];
}

let showMenuFn: ((event: React.MouseEvent, items: OutlineContextMenuItem[]) => void) | null = null;

export function showOutlineContextMenu(
  event: React.MouseEvent,
  items: OutlineContextMenuItem[]
): void {
  if (showMenuFn) {
    showMenuFn(event, items);
  }
}

export const OutlineContextMenuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ContextMenuState>({
    visible: false,
    x: 0,
    y: 0,
    items: [],
  });

  const menuRef = useRef<HTMLDivElement>(null);

  const show = useCallback((event: React.MouseEvent, items: OutlineContextMenuItem[]) => {
    event.preventDefault();
    event.stopPropagation();
    setState({
      visible: true,
      x: event.clientX,
      y: event.clientY,
      items,
    });
  }, []);

  useEffect(() => {
    showMenuFn = show;
    return () => {
      showMenuFn = null;
    };
  }, [show]);

  const hide = useCallback(() => {
    setState((prev) => ({ ...prev, visible: false }));
  }, []);

  useEffect(() => {
    if (!state.visible) return;

    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        hide();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        hide();
      }
    };

    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [state.visible, hide]);

  return (
    <>
      {children}
      {state.visible &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              left: state.x,
              top: state.y,
              zIndex: 1060,
              background: '#fff',
              borderRadius: 6,
              boxShadow: '0 6px 16px 0 rgba(0,0,0,0.08), 0 3px 6px -4px rgba(0,0,0,0.12), 0 9px 28px 8px rgba(0,0,0,0.05)',
              padding: '4px 0',
              minWidth: 120,
              fontSize: 13,
            }}
          >
            {state.items.map((item, index) => (
              <div
                key={index}
                onClick={() => {
                  item.onClick();
                  hide();
                }}
                style={{
                  padding: '5px 12px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  userSelect: 'none',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = '#f5f5f5';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = 'transparent';
                }}
              >
                {item.label}
              </div>
            ))}
          </div>,
          document.body
        )}
    </>
  );
};
