import { forwardRef, useEffect, useId, useRef } from 'react';
import type {
  CSSProperties,
  HTMLAttributes,
  KeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react';
import { CloseIcon, MaximizeIcon, MinimizeIcon, RestoreIcon } from '../internal/icons';
import { clamp, cx, useControllableState } from '../internal/utils';
import { MicaPortal, useMica } from '../theme/MicaProvider';
import { useOverlayZIndex } from '../core/overlayStack';
import { useWindowTaskbar } from './WindowTaskbar';

export type WindowState = 'normal' | 'maximized' | 'minimized';
export interface WindowPosition {
  x: number;
  y: number;
}
export interface WindowSize {
  width: number;
  height: number;
}
export type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export interface WindowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onResize'> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: ReactNode;
  icon?: ReactNode;
  footer?: ReactNode;
  modal?: boolean;
  closable?: boolean;
  closeOnEscape?: boolean;
  closeOnMaskClick?: boolean;
  width?: number | string;
  bodyStyle?: CSSProperties;
  position?: WindowPosition;
  defaultPosition?: WindowPosition;
  onPositionChange?: (position: WindowPosition) => void;
  size?: WindowSize;
  defaultSize?: WindowSize;
  onResize?: (size: WindowSize) => void;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  draggable?: boolean;
  resizable?: boolean;
  maximizable?: boolean;
  minimizable?: boolean;
  windowState?: WindowState;
  defaultWindowState?: WindowState;
  onWindowStateChange?: (state: WindowState) => void;
  keepAlive?: boolean;
  centered?: boolean;
  inline?: boolean;
  constrain?: boolean;
  container?: HTMLElement | null | (() => HTMLElement | null);
}

export interface WindowBaseProps extends WindowProps {
  dialogMode?: boolean;
}

interface InteractionStart {
  clientX: number;
  clientY: number;
  position: WindowPosition;
  size: WindowSize;
  direction?: ResizeDirection;
}

const resizeDirections: ResizeDirection[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

export const WindowBase = forwardRef<HTMLDivElement, WindowBaseProps>(function WindowBase(
  {
    open,
    defaultOpen = false,
    onOpenChange,
    title,
    icon,
    footer,
    modal = false,
    closable = true,
    closeOnEscape = true,
    closeOnMaskClick = false,
    width = 520,
    bodyStyle,
    position,
    defaultPosition = { x: 96, y: 80 },
    onPositionChange,
    size,
    defaultSize = { width: 520, height: 360 },
    onResize,
    minWidth = 240,
    minHeight = 160,
    maxWidth = Number.POSITIVE_INFINITY,
    maxHeight = Number.POSITIVE_INFINITY,
    draggable = true,
    resizable = true,
    maximizable = true,
    minimizable = true,
    windowState,
    defaultWindowState = 'normal',
    onWindowStateChange,
    keepAlive = true,
    centered = false,
    inline = false,
    constrain = true,
    container,
    dialogMode = false,
    className,
    children,
    ...props
  },
  forwardedRef,
) {
  const { locale } = useMica();
  const titleId = useId();
  const innerRef = useRef<HTMLDivElement | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const interaction = useRef<InteractionStart | null>(null);
  const restoreRect = useRef<{ position: WindowPosition; size: WindowSize } | null>(null);
  const [zIndex, bringToFront] = useOverlayZIndex();
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [currentPosition, setPosition] = useControllableState({
    value: position,
    defaultValue: defaultPosition,
    onChange: onPositionChange,
  });
  const [currentSize, setSize] = useControllableState({
    value: size,
    defaultValue: defaultSize,
    onChange: onResize,
  });
  const [currentState, setWindowState] = useControllableState<WindowState>({
    value: windowState,
    defaultValue: defaultWindowState,
    onChange: onWindowStateChange,
  });
  const taskbar = useWindowTaskbar();
  const registerTaskbar = taskbar?.register;
  const windowId = useId();
  const centeredOnce = useRef(false);

  function resolveContainer(): HTMLElement | null {
    if (typeof container === 'function') return container();
    return container ?? null;
  }

  function getBounds() {
    if (constrain) {
      const element = resolveContainer();
      if (element) {
        const rect = element.getBoundingClientRect();
        return {
          left: rect.left,
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
        };
      }
    }
    return {
      left: 0,
      top: 0,
      right: window.innerWidth,
      bottom: window.innerHeight,
      width: window.innerWidth,
      height: window.innerHeight,
    };
  }

  useEffect(() => {
    if (!isOpen) {
      centeredOnce.current = false;
      return;
    }
    if (!centered || dialogMode || inline || centeredOnce.current) return;
    const bounds = getBounds();
    setPosition({
      x: bounds.left + Math.max(0, (bounds.width - currentSize.width) / 2),
      y: bounds.top + Math.max(0, (bounds.height - currentSize.height) / 2),
    });
    centeredOnce.current = true;
  }, [isOpen, centered, dialogMode, inline, currentSize.width, currentSize.height]);

  useEffect(() => {
    if (!registerTaskbar || !isOpen || currentState !== 'minimized' || inline) return;
    return registerTaskbar({
      id: windowId,
      title: title ?? 'Window',
      icon,
      restore: () => {
        if (restoreRect.current) {
          setPosition(restoreRect.current.position);
          setSize(restoreRect.current.size);
        }
        setWindowState('normal');
        bringToFront();
      },
    });
  }, [registerTaskbar, isOpen, currentState, inline, windowId, title, icon, bringToFront]);

  useEffect(() => {
    if (!isOpen) return;
    previousFocus.current = document.activeElement as HTMLElement | null;
    const frame = innerRef.current;
    const focusTarget = frame?.querySelector<HTMLElement>(
      'input, button, select, textarea, [tabindex="0"]',
    );
    (focusTarget ?? frame)?.focus();
    const previousOverflow = document.body.style.overflow;
    if (modal && !inline) document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus.current?.focus();
    };
  }, [isOpen, modal, inline]);

  if (!isOpen) return null;

  function close() {
    setOpen(false);
  }
  function changeWindowState(next: WindowState) {
    if (next !== 'normal' && currentState === 'normal') {
      restoreRect.current = { position: currentPosition, size: currentSize };
    }
    if (next === 'normal' && currentState !== 'normal' && restoreRect.current) {
      setPosition(restoreRect.current.position);
      setSize(restoreRect.current.size);
    }
    setWindowState(next);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    props.onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'Escape' && closeOnEscape) {
      event.stopPropagation();
      close();
    }
    if (event.key !== 'Tab' || !modal) return;
    const focusable = innerRef.current?.querySelectorAll<HTMLElement>(
      'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]',
    );
    if (!focusable?.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  function beginDrag(event: ReactPointerEvent<HTMLElement>) {
    if (
      !draggable ||
      inline ||
      currentState !== 'normal' ||
      event.button !== 0 ||
      (event.target as Element).closest('button')
    )
      return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    interaction.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      position: currentPosition,
      size: currentSize,
    };
  }

  function beginResize(event: ReactPointerEvent<HTMLButtonElement>, direction: ResizeDirection) {
    if (!resizable || currentState !== 'normal' || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    interaction.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      position: currentPosition,
      size: currentSize,
      direction,
    };
  }

  function moveInteraction(event: ReactPointerEvent<HTMLElement>) {
    const start = interaction.current;
    if (!start) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    const bounds = getBounds();
    if (start.direction) {
      const direction = start.direction;
      let boundWidth = Math.min(maxWidth, inline ? bounds.width : bounds.right - start.position.x);
      let boundHeight = Math.min(
        maxHeight,
        inline ? bounds.height : bounds.bottom - start.position.y,
      );
      if (direction.includes('w')) {
        boundWidth = Math.min(
          boundWidth,
          start.size.width + start.position.x - bounds.left,
          bounds.width,
        );
      }
      if (direction.includes('n')) {
        boundHeight = Math.min(
          boundHeight,
          start.size.height + start.position.y - bounds.top,
          bounds.height,
        );
      }
      const nextWidth = clamp(
        start.size.width + (direction.includes('e') ? dx : direction.includes('w') ? -dx : 0),
        Math.min(minWidth, boundWidth),
        boundWidth,
      );
      const nextHeight = clamp(
        start.size.height + (direction.includes('s') ? dy : direction.includes('n') ? -dy : 0),
        Math.min(minHeight, boundHeight),
        boundHeight,
      );
      setSize({ width: nextWidth, height: nextHeight });
      if (direction.includes('w') || direction.includes('n')) {
        setPosition({
          x: direction.includes('w')
            ? start.position.x + start.size.width - nextWidth
            : start.position.x,
          y: direction.includes('n')
            ? start.position.y + start.size.height - nextHeight
            : start.position.y,
        });
      }
    } else {
      setPosition({
        x: clamp(
          start.position.x + dx,
          bounds.left,
          Math.max(bounds.left, bounds.right - Math.min(start.size.width, 80)),
        ),
        y: clamp(start.position.y + dy, bounds.top, Math.max(bounds.top, bounds.bottom - 34)),
      });
    }
  }

  function endInteraction(event: ReactPointerEvent<HTMLElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    interaction.current = null;
  }

  const frameStyle: CSSProperties = dialogMode
    ? { position: 'relative', width }
    : inline
      ? {
          position: currentState === 'maximized' ? 'absolute' : 'relative',
          inset: currentState === 'maximized' ? 0 : undefined,
          width: currentState === 'maximized' ? '100%' : currentSize.width,
          height: currentState === 'maximized' ? '100%' : currentSize.height,
          maxWidth: '100%',
          maxHeight: '100%',
        }
      : currentState === 'maximized'
        ? {
            position: 'fixed',
            left: 0,
            top: 0,
            width: '100vw',
            height: '100vh',
            maxWidth: '100vw',
            maxHeight: '100vh',
          }
        : currentState === 'minimized'
          ? { position: 'fixed', left: 12, bottom: taskbar ? 44 : 12, width: 240, height: 'auto' }
          : {
              position: 'fixed',
              left: currentPosition.x,
              top: currentPosition.y,
              width: currentSize.width,
              height: currentSize.height,
              maxWidth: 'calc(100vw - 16px)',
              maxHeight: 'calc(100vh - 16px)',
            };
  const canDrag = draggable && currentState === 'normal' && !dialogMode && !inline;
  const canResize = resizable && currentState === 'normal' && !dialogMode;

  const frame = (
    <div
      {...props}
      ref={(node) => {
        innerRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      }}
      role="dialog"
      aria-modal={!inline && modal ? true : undefined}
      aria-labelledby={title != null ? titleId : undefined}
      tabIndex={-1}
      data-window-state={currentState}
      className={cx(
        'mica-window',
        dialogMode && 'mica-dialog',
        inline && 'mica-window--inline',
        currentState !== 'normal' && `is-${currentState}`,
        className,
      )}
      style={{ ...frameStyle, ...props.style, ...(inline ? { zIndex } : undefined) }}
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        bringToFront();
      }}
    >
      {(title != null || closable || maximizable || minimizable) && (
        <header
          className="mica-dialog__header mica-window__header"
          onPointerDown={canDrag ? beginDrag : undefined}
          onPointerMove={canDrag ? moveInteraction : undefined}
          onPointerUp={canDrag ? endInteraction : undefined}
          onPointerCancel={canDrag ? endInteraction : undefined}
          onDoubleClick={() => {
            if (maximizable && currentState !== 'minimized')
              changeWindowState(currentState === 'maximized' ? 'normal' : 'maximized');
          }}
        >
          {icon && <span className="mica-window__icon">{icon}</span>}
          <div
            className="mica-dialog__title"
            id={titleId}
            onClick={() => currentState === 'minimized' && changeWindowState('normal')}
          >
            {title}
          </div>
          {minimizable && currentState !== 'minimized' && (
            <button
              type="button"
              className="mica-icon-button"
              aria-label={locale.minimizeText}
              onClick={() => changeWindowState('minimized')}
            >
              <MinimizeIcon />
            </button>
          )}
          {maximizable && (
            <button
              type="button"
              className="mica-icon-button"
              aria-label={currentState === 'normal' ? locale.maximizeText : locale.restoreText}
              onClick={() => changeWindowState(currentState === 'normal' ? 'maximized' : 'normal')}
            >
              {currentState === 'normal' ? <MaximizeIcon /> : <RestoreIcon />}
            </button>
          )}
          {closable && (
            <button
              type="button"
              className="mica-icon-button"
              aria-label={locale.closeText}
              onClick={close}
            >
              <CloseIcon />
            </button>
          )}
        </header>
      )}
      {(currentState !== 'minimized' || keepAlive) && (
        <div
          className="mica-dialog__body mica-window__body"
          style={bodyStyle}
          hidden={currentState === 'minimized'}
        >
          {children}
        </div>
      )}
      {footer != null && currentState !== 'minimized' && (
        <footer className="mica-dialog__footer">{footer}</footer>
      )}
      {canResize &&
        resizeDirections.map((direction) => (
          <button
            type="button"
            tabIndex={-1}
            aria-label={`Resize ${direction}`}
            key={direction}
            className={`mica-resize-handle mica-resize-handle--${direction}`}
            onPointerDown={(event) => beginResize(event, direction)}
            onPointerMove={moveInteraction}
            onPointerUp={endInteraction}
            onPointerCancel={endInteraction}
          />
        ))}
    </div>
  );

  if (inline) return frame;
  return (
    <MicaPortal>
      <div
        className={cx('mica-dialog__mask', !modal && 'mica-dialog__mask--nonmodal')}
        style={{ zIndex }}
        onMouseDown={(event) => {
          if (modal && closeOnMaskClick && event.target === event.currentTarget) close();
        }}
      >
        {frame}
      </div>
    </MicaPortal>
  );
});

export const Window = forwardRef<HTMLDivElement, WindowProps>(function Window(props, ref) {
  return <WindowBase {...props} ref={ref} />;
});
