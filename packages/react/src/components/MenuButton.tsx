import { useRef } from 'react';
import type { ReactNode } from 'react';
import { ChevronDownIcon } from '../internal/icons';
import { AnchorPopup } from '../internal/AnchorPopup';
import { cx, useControllableState } from '../internal/utils';
import { Button, type NativeButtonProps } from './Button';

export type MenuButtonProps = NativeButtonProps & {
  menu: ReactNode;
  trigger?: 'click' | 'hover';
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  menuClassName?: string;
};

export function MenuButton({
  menu,
  trigger = 'click',
  open,
  defaultOpen = false,
  onOpenChange,
  menuClassName,
  className,
  children,
  onClick,
  ...props
}: MenuButtonProps) {
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  return (
    <span
      ref={rootRef}
      className={cx('mica-menu-button', className)}
      onMouseEnter={() => trigger === 'hover' && setOpen(true)}
      onMouseLeave={(event) => {
        if (trigger === 'hover' && !event.relatedTarget) setOpen(false);
      }}
    >
      <Button
        {...props}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) setOpen(!isOpen);
        }}
      >
        {children}
        <ChevronDownIcon size={12} />
      </Button>
      <AnchorPopup
        anchorRef={rootRef}
        open={isOpen}
        onClose={() => setOpen(false)}
        className={menuClassName}
        onClick={(event) => {
          if ((event.target as Element).closest('[role="menuitem"]')) setOpen(false);
        }}
      >
        {menu}
      </AnchorPopup>
    </span>
  );
}
