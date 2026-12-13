import { useRef } from 'react';
import { ChevronDownIcon } from '../internal/icons';
import { AnchorPopup } from '../internal/AnchorPopup';
import { cx, useControllableState } from '../internal/utils';
import { Button } from './Button';
import type { MenuButtonProps } from './MenuButton';

export function SplitButton({
  menu,
  open,
  defaultOpen = false,
  onOpenChange,
  menuClassName,
  className,
  children,
  onClick,
  trigger: _trigger,
  ...props
}: MenuButtonProps) {
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  return (
    <span ref={rootRef} className={cx('mica-split-button', className)}>
      <Button {...props} className="mica-split-button__action" onClick={onClick}>
        {children}
      </Button>
      <Button
        {...props}
        className="mica-split-button__arrow"
        aria-label="Open menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setOpen(!isOpen)}
      >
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
