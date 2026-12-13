import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { cx } from '../internal/utils';
import { MicaPortal } from '../theme/MicaProvider';
import { useOverlayZIndex } from '../core/overlayStack';

export type PopoverPlacement =
  'bottom-start' | 'bottom-end' | 'top-start' | 'top-end' | 'left-start' | 'right-start';
export interface PopoverPosition {
  x: number;
  y: number;
}

export interface PopoverProps {
  open: boolean;
  onClose?: () => void;
  anchorRef?: RefObject<HTMLElement | null>;
  position?: PopoverPosition;
  placement?: PopoverPlacement;
  matchWidth?: boolean;
  closeOnOutsideClick?: boolean;
  closeOnEscape?: boolean;
  autoFlip?: boolean;
  className?: string;
  children: ReactNode;
}

export function Popover({
  open,
  onClose,
  anchorRef,
  position,
  placement = 'bottom-start',
  matchWidth = false,
  closeOnOutsideClick = true,
  closeOnEscape = true,
  autoFlip = true,
  className,
  children,
}: PopoverProps) {
  const popupRef = useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = useState<CSSProperties>({});
  const [zIndex, bringToFront] = useOverlayZIndex();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const popup = popupRef.current?.getBoundingClientRect();
      const popupWidth = popup?.width ?? 0;
      const popupHeight = popup?.height ?? 0;
      const anchor = anchorRef?.current?.getBoundingClientRect();
      let top = position?.y ?? (anchor?.bottom ?? 0) + 2;
      let left = position?.x ?? anchor?.left ?? 0;
      if (anchor && !position) {
        if (placement.startsWith('top')) top = anchor.top - popupHeight - 2;
        if (placement.startsWith('left')) {
          top = anchor.top;
          left = anchor.left - popupWidth - 2;
        }
        if (placement.startsWith('right')) {
          top = anchor.top;
          left = anchor.right + 2;
        }
        if (
          placement.endsWith('end') &&
          !placement.startsWith('left') &&
          !placement.startsWith('right')
        )
          left = anchor.right - popupWidth;
      }
      if (autoFlip && position) {
        if (top + popupHeight > window.innerHeight - 4 && position.y > popupHeight + 8)
          top = position.y - popupHeight;
        if (left + popupWidth > window.innerWidth - 4 && position.x > popupWidth + 8)
          left = position.x - popupWidth;
      }
      if (autoFlip && anchor && !position) {
        if (
          placement.startsWith('bottom') &&
          top + popupHeight > window.innerHeight - 4 &&
          anchor.top > popupHeight + 8
        ) {
          top = anchor.top - popupHeight - 2;
        } else if (
          placement.startsWith('top') &&
          top < 4 &&
          window.innerHeight - anchor.bottom > popupHeight + 8
        ) {
          top = anchor.bottom + 2;
        } else if (
          placement.startsWith('right') &&
          left + popupWidth > window.innerWidth - 4 &&
          anchor.left > popupWidth + 8
        ) {
          left = anchor.left - popupWidth - 2;
        } else if (
          placement.startsWith('left') &&
          left < 4 &&
          window.innerWidth - anchor.right > popupWidth + 8
        ) {
          left = anchor.right + 2;
        }
      }
      setStyle({
        position: 'fixed',
        top: Math.max(4, Math.min(top, window.innerHeight - popupHeight - 4)),
        left: Math.max(4, Math.min(left, window.innerWidth - popupWidth - 4)),
        minWidth: matchWidth ? anchor?.width : undefined,
        zIndex,
      });
    };
    update();
    const frame = requestAnimationFrame(update);
    const pointerDown = (event: PointerEvent) => {
      if (!closeOnOutsideClick) return;
      if (
        !anchorRef?.current?.contains(event.target as Node) &&
        !popupRef.current?.contains(event.target as Node)
      )
        closeRef.current?.();
    };
    const keyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && closeOnEscape) closeRef.current?.();
    };
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    document.addEventListener('pointerdown', pointerDown);
    document.addEventListener('keydown', keyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      document.removeEventListener('pointerdown', pointerDown);
      document.removeEventListener('keydown', keyDown);
    };
  }, [
    open,
    anchorRef,
    position,
    placement,
    matchWidth,
    closeOnOutsideClick,
    closeOnEscape,
    autoFlip,
    zIndex,
  ]);

  if (!open) return null;
  return (
    <MicaPortal>
      <div
        ref={popupRef}
        className={cx('mica-popover', className)}
        style={style}
        onPointerDown={bringToFront}
      >
        {children}
      </div>
    </MicaPortal>
  );
}

export const Dropdown = Popover;
