import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ButtonHTMLAttributes, HTMLAttributes, Key, ReactNode } from 'react';
import { ChevronRightIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';

interface MenuContextValue {
  onAction: (value: Key) => void;
}

const MenuContext = createContext<MenuContextValue | null>(null);

export interface MenuProps extends HTMLAttributes<HTMLDivElement> {
  onItemClick?: (value: Key) => void;
}

export function Menu({ onItemClick, className, children, ...props }: MenuProps) {
  const parent = useContext(MenuContext);
  return (
    <MenuContext.Provider
      value={{
        onAction: (value) => {
          onItemClick?.(value);
          parent?.onAction(value);
        },
      }}
    >
      <div {...props} role="menu" className={cx('mica-menu', className)}>
        {children}
      </div>
    </MenuContext.Provider>
  );
}

export interface MenuItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  value: Key;
  icon?: ReactNode;
  shortcut?: ReactNode;
}

export function MenuItem({
  value,
  icon,
  shortcut,
  children,
  className,
  disabled,
  onClick,
  ...props
}: MenuItemProps) {
  const menu = useContext(MenuContext);
  return (
    <button
      {...props}
      type="button"
      role="menuitem"
      className={cx('mica-menu__item', className)}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) menu?.onAction(value);
      }}
    >
      <span className="mica-menu__icon">{icon}</span>
      <span className="mica-menu__label">{children}</span>
      {shortcut != null && <span className="mica-menu__shortcut">{shortcut}</span>}
    </button>
  );
}

export interface SubMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
  align?: 'left' | 'right';
}

export function SubMenu({
  title,
  icon,
  disabled = false,
  open,
  defaultOpen = false,
  onOpenChange,
  openDelay = 100,
  closeDelay = 200,
  align = 'right',
  children,
  className,
  ...props
}: SubMenuProps) {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [actualAlign, setActualAlign] = useState(align);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const openTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      window.clearTimeout(openTimer.current);
      window.clearTimeout(closeTimer.current);
    },
    [],
  );
  useEffect(() => {
    setActualAlign(align);
  }, [align]);
  useEffect(() => {
    if (!isOpen || align !== 'right') return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (rect && rect.right + 180 > window.innerWidth && rect.left > 180) setActualAlign('left');
    else setActualAlign('right');
  }, [isOpen, align]);

  function scheduleOpen() {
    if (disabled) return;
    window.clearTimeout(closeTimer.current);
    openTimer.current = window.setTimeout(() => setOpen(true), openDelay);
  }
  function scheduleClose() {
    window.clearTimeout(openTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), closeDelay);
  }

  return (
    <div
      {...props}
      ref={rootRef}
      className={cx(
        'mica-menu__submenu',
        isOpen && 'is-open',
        disabled && 'is-disabled',
        className,
      )}
      onMouseEnter={scheduleOpen}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="mica-menu__item"
        disabled={disabled}
        onClick={() => setOpen(!isOpen)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            setOpen(true);
          }
          if (event.key === 'Escape') setOpen(false);
        }}
      >
        <span className="mica-menu__icon">{icon}</span>
        <span className="mica-menu__label">{title}</span>
        <ChevronRightIcon size={12} />
      </button>
      {isOpen && (
        <div
          className="mica-menu__submenu-popup"
          role="menu"
          style={
            actualAlign === 'left'
              ? { right: 'calc(100% - 2px)', left: 'auto' }
              : { left: 'calc(100% - 2px)' }
          }
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function MenuSeparator() {
  return <div className="mica-menu__separator" role="separator" />;
}
