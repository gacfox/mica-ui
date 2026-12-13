import { useEffect } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../internal/utils';

export interface CollapseTransitionProps extends HTMLAttributes<HTMLDivElement> {
  open: boolean;
  duration?: number;
  children?: ReactNode;
  onExited?: () => void;
}

export function CollapseTransition({
  open,
  duration = 180,
  children,
  onExited,
  className,
  style,
  ...props
}: CollapseTransitionProps) {
  useEffect(() => {
    if (open || !onExited) return;
    const timer = window.setTimeout(onExited, duration);
    return () => window.clearTimeout(timer);
  }, [open, onExited, duration]);

  return (
    <div
      {...props}
      className={cx('mica-collapse-transition', open && 'is-open', className)}
      style={
        {
          gridTemplateRows: open ? '1fr' : '0fr',
          transitionDuration: `${duration}ms`,
          ...style,
        } as CSSProperties
      }
      aria-hidden={!open || undefined}
      data-state={open ? 'open' : 'closed'}
    >
      <div className="mica-collapse-transition__inner">
        <div className="mica-collapse-transition__content">{children}</div>
      </div>
    </div>
  );
}
