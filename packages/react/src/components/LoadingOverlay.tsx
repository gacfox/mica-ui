import type { HTMLAttributes, ReactNode } from 'react';
import { LoadingIcon } from '../internal/icons';
import { cx } from '../internal/utils';
import { MicaPortal, useMica } from '../theme/MicaProvider';
import { useOverlayZIndex } from '../core/overlayStack';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  text?: ReactNode;
}

export function Spinner({ text, className, ...props }: SpinnerProps) {
  const { locale } = useMica();
  return (
    <span {...props} className={cx('mica-spinner', className)} role="status">
      <LoadingIcon className="mica-spin" />
      <span>{text ?? locale.loadingText}</span>
    </span>
  );
}

export interface LoadingOverlayProps extends HTMLAttributes<HTMLDivElement> {
  loading?: boolean;
  text?: ReactNode;
  fullScreen?: boolean;
  children?: ReactNode;
}

export function LoadingOverlay({
  loading = true,
  text,
  fullScreen = false,
  children,
  className,
  ...props
}: LoadingOverlayProps) {
  const [zIndex] = useOverlayZIndex();
  if (!loading) return <>{children}</>;
  const overlay = (
    <div
      {...props}
      className={cx(
        'mica-loading-overlay',
        fullScreen && 'mica-loading-overlay--fullscreen',
        className,
      )}
      style={{ ...props.style, zIndex }}
      role="alert"
      aria-busy="true"
    >
      <Spinner text={text} />
    </div>
  );
  return (
    <div
      className={cx('mica-loading-container', fullScreen && 'mica-loading-container--fullscreen')}
      aria-busy={loading}
    >
      {children}
      {fullScreen ? <MicaPortal>{overlay}</MicaPortal> : overlay}
    </div>
  );
}
