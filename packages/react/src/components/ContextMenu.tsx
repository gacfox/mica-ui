import { useCallback, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { Popover, type PopoverPosition } from './Popover';

export function useContextMenu() {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<PopoverPosition>({ x: 0, y: 0 });
  const openAt = useCallback((eventOrPosition: MouseEvent | PopoverPosition) => {
    if ('clientX' in eventOrPosition) {
      eventOrPosition.preventDefault();
      setPosition({ x: eventOrPosition.clientX, y: eventOrPosition.clientY });
    } else {
      setPosition(eventOrPosition);
    }
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  return { open, position, openAt, close };
}

export interface ContextMenuProps {
  open: boolean;
  position: PopoverPosition;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}

export function ContextMenu({ open, position, onClose, children, className }: ContextMenuProps) {
  return (
    <Popover open={open} position={position} onClose={onClose} className={className} autoFlip>
      {children}
    </Popover>
  );
}
