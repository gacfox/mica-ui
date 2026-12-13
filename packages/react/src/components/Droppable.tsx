import { useEffect, useRef, useState } from 'react';
import type { DragEvent, HTMLAttributes } from 'react';
import { cx } from '../internal/utils';
import { acceptsDragData, type MicaDragData, type MicaDragEventDetail } from '../internal/dragDrop';

export interface DroppableProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onDragEnter' | 'onDragOver' | 'onDragLeave'
> {
  accept?: string[];
  disabled?: boolean;
  onDropData?: (data: Record<string, string>, event: DragEvent<HTMLDivElement>) => void;
  onMicaDrop?: (data: MicaDragData) => void;
  onDragEnter?: (data: MicaDragData) => void;
  onDragOver?: (data: MicaDragData) => void;
  onDragLeave?: (data: MicaDragData) => void;
}

export function Droppable({
  accept,
  disabled = false,
  onDropData,
  onMicaDrop,
  onDragEnter,
  onDragOver,
  onDragLeave,
  className,
  children,
  ...props
}: DroppableProps) {
  const [over, setOver] = useState(false);
  const overRef = useRef(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const handlersRef = useRef({
    accept,
    disabled,
    onMicaDrop,
    onDragEnter,
    onDragOver,
    onDragLeave,
  });
  handlersRef.current = { accept, disabled, onMicaDrop, onDragEnter, onDragOver, onDragLeave };

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const detail = (event: Event) => (event as CustomEvent<MicaDragEventDetail>).detail;
    const enter = (event: Event) => {
      const { accept, disabled, onDragEnter } = handlersRef.current;
      if (disabled) return;
      const payload = detail(event);
      if (!acceptsDragData(accept, payload.data)) return;
      payload.accept();
      overRef.current = true;
      setOver(true);
      onDragEnter?.(payload.data);
    };
    const overHandler = (event: Event) => {
      const { accept, disabled, onDragOver } = handlersRef.current;
      if (disabled) return;
      const payload = detail(event);
      if (acceptsDragData(accept, payload.data) && overRef.current) onDragOver?.(payload.data);
    };
    const leave = (event: Event) => {
      const { onDragLeave } = handlersRef.current;
      const payload = detail(event);
      overRef.current = false;
      setOver(false);
      onDragLeave?.(payload.data);
    };
    const drop = (event: Event) => {
      const { accept, disabled, onMicaDrop } = handlersRef.current;
      if (disabled) return;
      const payload = detail(event);
      if (!acceptsDragData(accept, payload.data)) return;
      payload.accept();
      overRef.current = false;
      setOver(false);
      onMicaDrop?.(payload.data);
    };
    element.addEventListener('mica:drag-enter', enter);
    element.addEventListener('mica:drag-over', overHandler);
    element.addEventListener('mica:drag-leave', leave);
    element.addEventListener('mica:drag-drop', drop);
    return () => {
      element.removeEventListener('mica:drag-enter', enter);
      element.removeEventListener('mica:drag-over', overHandler);
      element.removeEventListener('mica:drag-leave', leave);
      element.removeEventListener('mica:drag-drop', drop);
    };
  }, []);

  return (
    <div
      {...props}
      ref={rootRef}
      className={cx('mica-droppable', over && 'is-over', className)}
      onDragOver={(event) => {
        if (disabled || (accept && !accept.some((type) => event.dataTransfer.types.includes(type))))
          return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setOver(false);
      }}
      onDrop={(event) => {
        props.onDrop?.(event);
        if (disabled) return;
        event.preventDefault();
        setOver(false);
        const data: Record<string, string> = {};
        Array.from(event.dataTransfer.types).forEach((type) => {
          data[type] = event.dataTransfer.getData(type);
        });
        onDropData?.(data, event);
      }}
    >
      {children}
    </div>
  );
}
