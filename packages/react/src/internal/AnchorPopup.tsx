import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEventHandler, ReactNode, RefObject } from 'react';
import { cx } from './utils';
import { MicaPortal } from '../theme/MicaProvider';

export interface AnchorPopupProps {
  anchorRef: RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  matchWidth?: boolean;
  placement?: 'bottom-start' | 'bottom-end' | 'top-start';
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  onClick?: MouseEventHandler<HTMLDivElement>;
}

export function AnchorPopup({
  anchorRef,
  open,
  onClose,
  children,
  className,
  matchWidth = false,
  placement = 'bottom-start',
  closeOnEscape = true,
  closeOnOutsideClick = true,
  onClick,
}: AnchorPopupProps) {
  const popupRef = useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = useState<CSSProperties>({});
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const anchor = anchorRef.current?.getBoundingClientRect();
      if (!anchor) return;
      const popup = popupRef.current?.getBoundingClientRect();
      const popupWidth = popup?.width ?? (matchWidth ? anchor.width : 0);
      const top =
        placement === 'top-start' ? anchor.top - (popup?.height ?? 0) - 2 : anchor.bottom + 2;
      const left = placement === 'bottom-end' ? anchor.right - popupWidth : anchor.left;
      setStyle({
        top: Math.max(4, top),
        left: Math.max(4, Math.min(left, window.innerWidth - popupWidth - 4)),
        minWidth: matchWidth ? anchor.width : undefined,
      });
    };
    update();
    const frame = requestAnimationFrame(update);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    const pointerDown = (event: PointerEvent) => {
      if (!closeOnOutsideClick) return;
      if (
        !anchorRef.current?.contains(event.target as Node) &&
        !popupRef.current?.contains(event.target as Node)
      )
        closeRef.current();
    };
    const keyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && closeOnEscape) closeRef.current();
    };
    document.addEventListener('pointerdown', pointerDown);
    document.addEventListener('keydown', keyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      document.removeEventListener('pointerdown', pointerDown);
      document.removeEventListener('keydown', keyDown);
    };
  }, [open, anchorRef, matchWidth, placement, closeOnEscape, closeOnOutsideClick]);

  if (!open) return null;
  return (
    <MicaPortal>
      <div
        ref={popupRef}
        className={cx('mica-anchor-popup', className)}
        style={style}
        onClick={onClick}
      >
        {children}
      </div>
    </MicaPortal>
  );
}
