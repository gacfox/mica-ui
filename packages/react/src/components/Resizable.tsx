import { useRef } from 'react';
import type { HTMLAttributes, PointerEvent as ReactPointerEvent } from 'react';
import { clamp, cx, useControllableState } from '../internal/utils';

export type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
export interface ResizableProps extends HTMLAttributes<HTMLDivElement> {
  width?: number;
  height?: number;
  defaultWidth?: number;
  defaultHeight?: number;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  handles?: ResizeDirection[];
  onResize?: (size: { width: number; height: number }) => void;
  disabled?: boolean;
}

export function Resizable({
  width,
  height,
  defaultWidth = 300,
  defaultHeight = 200,
  minWidth = 40,
  minHeight = 30,
  maxWidth = Number.POSITIVE_INFINITY,
  maxHeight = Number.POSITIVE_INFINITY,
  handles = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'],
  onResize,
  disabled = false,
  className,
  style,
  children,
  ...props
}: ResizableProps) {
  const [currentWidth, setWidth] = useControllableState({
    value: width,
    defaultValue: defaultWidth,
  });
  const [currentHeight, setHeight] = useControllableState({
    value: height,
    defaultValue: defaultHeight,
  });
  const start = useRef({ x: 0, y: 0, width: 0, height: 0, direction: 'se' as ResizeDirection });
  function begin(event: ReactPointerEvent<HTMLButtonElement>, direction: ResizeDirection) {
    if (disabled) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = {
      x: event.clientX,
      y: event.clientY,
      width: currentWidth,
      height: currentHeight,
      direction,
    };
  }
  function resize(event: ReactPointerEvent<HTMLButtonElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const { x, y, width: initialWidth, height: initialHeight, direction } = start.current;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    const next = {
      width: clamp(
        initialWidth + (direction.includes('e') ? dx : direction.includes('w') ? -dx : 0),
        minWidth,
        maxWidth,
      ),
      height: clamp(
        initialHeight + (direction.includes('s') ? dy : direction.includes('n') ? -dy : 0),
        minHeight,
        maxHeight,
      ),
    };
    setWidth(next.width);
    setHeight(next.height);
    onResize?.(next);
  }
  return (
    <div
      {...props}
      className={cx('mica-resizable', className)}
      style={{ ...style, width: currentWidth, height: currentHeight }}
    >
      {children}
      {!disabled &&
        handles.map((direction) => (
          <button
            type="button"
            tabIndex={-1}
            aria-label={`Resize ${direction}`}
            key={direction}
            className={`mica-resize-handle mica-resize-handle--${direction}`}
            onPointerDown={(event) => begin(event, direction)}
            onPointerMove={resize}
          />
        ))}
    </div>
  );
}
