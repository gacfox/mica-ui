import { cloneElement, isValidElement, useEffect, useId, useRef, useState } from 'react';
import type { HTMLAttributes, ReactElement, ReactNode } from 'react';
import { cx, useControllableState } from '../internal/utils';
import { Popover, type PopoverPosition } from './Popover';

export interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'content'> {
  content: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  showDelay?: number;
  hideDelay?: number;
  trackMouse?: boolean;
  disabled?: boolean;
}

export function Tooltip({
  content,
  position = 'top',
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  showDelay = 0,
  hideDelay = 100,
  trackMouse = false,
  disabled = false,
  className,
  ...props
}: TooltipProps) {
  const id = useId();
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const timers = useRef<{ show?: number; hide?: number }>({});
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [mousePosition, setMousePosition] = useState<PopoverPosition>({ x: 0, y: 0 });
  useEffect(
    () => () => {
      window.clearTimeout(timers.current.show);
      window.clearTimeout(timers.current.hide);
    },
    [],
  );

  function show() {
    if (disabled) return;
    window.clearTimeout(timers.current.hide);
    timers.current.show = window.setTimeout(() => setOpen(true), showDelay);
  }
  function hide() {
    window.clearTimeout(timers.current.show);
    timers.current.hide = window.setTimeout(() => setOpen(false), hideDelay);
  }
  const trigger = isValidElement<{ 'aria-describedby'?: string }>(children)
    ? cloneElement(children as ReactElement<{ 'aria-describedby'?: string }>, {
        'aria-describedby':
          [children.props['aria-describedby'], isOpen ? id : undefined].filter(Boolean).join(' ') ||
          undefined,
      })
    : children;

  return (
    <span
      {...props}
      ref={anchorRef}
      className={cx('mica-tooltip', className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onMouseMove={(event) => {
        if (trackMouse) setMousePosition({ x: event.clientX + 8, y: event.clientY + 8 });
      }}
    >
      {trigger}
      <Popover
        open={isOpen}
        onClose={hide}
        anchorRef={anchorRef}
        position={trackMouse ? mousePosition : undefined}
        placement={
          position === 'top'
            ? 'top-start'
            : position === 'bottom'
              ? 'bottom-start'
              : position === 'left'
                ? 'left-start'
                : 'right-start'
        }
        className="mica-tooltip__floating"
        closeOnOutsideClick={false}
        closeOnEscape={false}
      >
        <span className="mica-tooltip__content" id={id} role="tooltip">
          {content}
        </span>
      </Popover>
    </span>
  );
}
