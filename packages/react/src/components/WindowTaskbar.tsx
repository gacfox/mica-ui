import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { RestoreIcon } from '../internal/icons';
import { cx } from '../internal/utils';
import { useMica } from '../theme/MicaProvider';

export interface WindowTaskbarItem {
  id: string;
  title: ReactNode;
  icon?: ReactNode;
  restore: () => void;
  close?: () => void;
}

interface WindowTaskbarRegistry {
  register: (item: WindowTaskbarItem) => () => void;
  entries: WindowTaskbarItem[];
}

const WindowTaskbarContext = createContext<WindowTaskbarRegistry | null>(null);

export interface WindowTaskbarProviderProps {
  children: ReactNode;
}

export function WindowTaskbarProvider({ children }: WindowTaskbarProviderProps) {
  const [entries, setEntries] = useState<WindowTaskbarItem[]>([]);
  const register = useCallback((item: WindowTaskbarItem) => {
    setEntries((current) => [...current.filter((entry) => entry.id !== item.id), item]);
    return () => setEntries((current) => current.filter((entry) => entry.id !== item.id));
  }, []);
  const value = useMemo(() => ({ register, entries }), [register, entries]);
  return <WindowTaskbarContext.Provider value={value}>{children}</WindowTaskbarContext.Provider>;
}

export function useWindowTaskbar(): WindowTaskbarRegistry | null {
  return useContext(WindowTaskbarContext);
}

export interface WindowTaskbarProps extends HTMLAttributes<HTMLDivElement> {
  position?: 'top' | 'bottom';
  emptyContent?: ReactNode;
}

export function WindowTaskbar({
  position = 'bottom',
  emptyContent,
  className,
  ...props
}: WindowTaskbarProps) {
  const { locale } = useMica();
  const registry = useWindowTaskbar();
  const entries = registry?.entries ?? [];
  return (
    <div
      {...props}
      className={cx('mica-window-taskbar', `mica-window-taskbar--${position}`, className)}
      role="toolbar"
      aria-label={locale.restoreText}
    >
      {entries.length === 0
        ? emptyContent
        : entries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className="mica-window-taskbar__item"
              title={typeof entry.title === 'string' ? entry.title : undefined}
              onClick={entry.restore}
            >
              <span className="mica-window-taskbar__icon">
                {entry.icon ?? <RestoreIcon size={13} />}
              </span>
              <span className="mica-window-taskbar__label">{entry.title}</span>
            </button>
          ))}
    </div>
  );
}
