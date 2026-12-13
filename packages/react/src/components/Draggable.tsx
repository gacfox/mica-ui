import { useRef } from 'react';
import type { HTMLAttributes, PointerEvent as ReactPointerEvent } from 'react';
import { useControllableState } from '../internal/utils';
import { emitDragEvent, type MicaDragData } from '../internal/dragDrop';

export interface DragPosition {
  x: number;
  y: number;
}
export interface DraggableProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onDragStart' | 'onDragEnd'
> {
  axis?: 'both' | 'x' | 'y';
  disabled?: boolean;
  handle?: string;
  position?: DragPosition;
  defaultPosition?: DragPosition;
  onPositionChange?: (position: DragPosition) => void;
  onDragStart?: (position: DragPosition) => void;
  onDragEnd?: (position: DragPosition) => void;
  data?: MicaDragData;
  revert?: boolean;
  onBeforeDrag?: (position: DragPosition) => boolean;
}

export function Draggable({
  axis = 'both',
  disabled = false,
  handle,
  position,
  defaultPosition = { x: 0, y: 0 },
  onPositionChange,
  onDragStart,
  onDragEnd,
  data = { 'application/x-mica': true },
  revert = false,
  onBeforeDrag,
  style,
  children,
  ...props
}: DraggableProps) {
  const [current, setCurrent] = useControllableState({
    value: position,
    defaultValue: defaultPosition,
    onChange: onPositionChange,
  });
  const start = useRef({ x: 0, y: 0, left: 0, top: 0 });
  const targetRef = useRef<Element | null>(null);
  const acceptedRef = useRef(false);
  return (
    <div
      {...props}
      style={{
        ...style,
        transform: `translate(${current.x}px, ${current.y}px)`,
        touchAction: 'none',
      }}
      onPointerDown={(event: ReactPointerEvent<HTMLDivElement>) => {
        props.onPointerDown?.(event);
        if (
          disabled ||
          event.button !== 0 ||
          (handle && !(event.target as Element).closest(handle))
        )
          return;
        if (onBeforeDrag && !onBeforeDrag(current)) return;
        start.current = { x: event.clientX, y: event.clientY, left: current.x, top: current.y };
        acceptedRef.current = false;
        targetRef.current = null;
        event.currentTarget.setPointerCapture(event.pointerId);
        onDragStart?.(current);
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        setCurrent({
          x:
            axis === 'y'
              ? start.current.left
              : start.current.left + event.clientX - start.current.x,
          y: axis === 'x' ? start.current.top : start.current.top + event.clientY - start.current.y,
        });
        const target = document.elementFromPoint(event.clientX, event.clientY);
        if (target !== targetRef.current) {
          if (targetRef.current)
            emitDragEvent(targetRef.current, 'leave', {
              data,
              clientX: event.clientX,
              clientY: event.clientY,
              accept: () => {
                acceptedRef.current = true;
              },
            });
          targetRef.current = target;
          emitDragEvent(target, 'enter', {
            data,
            clientX: event.clientX,
            clientY: event.clientY,
            accept: () => {
              acceptedRef.current = true;
            },
          });
        }
        emitDragEvent(target, 'over', {
          data,
          clientX: event.clientX,
          clientY: event.clientY,
          accept: () => {
            acceptedRef.current = true;
          },
        });
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event);
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        event.currentTarget.releasePointerCapture(event.pointerId);
        if (targetRef.current) {
          emitDragEvent(targetRef.current, 'drop', {
            data,
            clientX: event.clientX,
            clientY: event.clientY,
            accept: () => {
              acceptedRef.current = true;
            },
          });
          emitDragEvent(targetRef.current, 'leave', {
            data,
            clientX: event.clientX,
            clientY: event.clientY,
            accept: () => {
              acceptedRef.current = true;
            },
          });
        }
        if (revert && !acceptedRef.current)
          setCurrent({ x: start.current.left, y: start.current.top });
        targetRef.current = null;
        onDragEnd?.(current);
      }}
    >
      {children}
    </div>
  );
}
