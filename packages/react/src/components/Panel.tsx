import { forwardRef, useId } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { ChevronDownIcon, ChevronRightIcon, CloseIcon, LoadingIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { useMica } from '../theme/MicaProvider';

export interface PanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  icon?: ReactNode;
  tools?: ReactNode;
  footer?: ReactNode;
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  closable?: boolean;
  onClose?: () => void;
  border?: boolean;
  bodyClassName?: string;
  bodyStyle?: CSSProperties;
  loading?: boolean;
  loadingText?: ReactNode;
  error?: ReactNode;
  onRetry?: () => void;
  retryText?: ReactNode;
}

export const Panel = forwardRef<HTMLDivElement, PanelProps>(function Panel(
  {
    title,
    icon,
    tools,
    footer,
    collapsible = false,
    collapsed,
    defaultCollapsed = false,
    onCollapsedChange,
    closable = false,
    onClose,
    border = true,
    bodyClassName,
    bodyStyle,
    loading = false,
    loadingText,
    error,
    onRetry,
    retryText,
    className,
    children,
    ...props
  },
  ref,
) {
  const { locale } = useMica();
  const titleId = useId();
  const [isCollapsed, setCollapsed] = useControllableState({
    value: collapsed,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });
  const hasHeader = title != null || icon != null || tools != null || collapsible || closable;

  return (
    <section
      {...props}
      ref={ref}
      className={cx('mica-panel', !border && 'mica-panel--borderless', className)}
      aria-labelledby={title != null ? titleId : undefined}
    >
      {hasHeader && (
        <header className="mica-panel__header">
          {collapsible && (
            <button
              type="button"
              className="mica-icon-button"
              aria-label={isCollapsed ? locale.expandText : locale.collapseText}
              aria-expanded={!isCollapsed}
              onClick={() => setCollapsed(!isCollapsed)}
            >
              {isCollapsed ? <ChevronRightIcon /> : <ChevronDownIcon />}
            </button>
          )}
          {icon && <span className="mica-panel__icon">{icon}</span>}
          {title != null && (
            <div className="mica-panel__title" id={titleId}>
              {title}
            </div>
          )}
          <div className="mica-panel__tools">
            {tools}
            {closable && (
              <button
                type="button"
                className="mica-icon-button"
                aria-label={locale.closeText}
                onClick={onClose}
              >
                <CloseIcon />
              </button>
            )}
          </div>
        </header>
      )}
      {!isCollapsed && (
        <>
          <div
            className={cx('mica-panel__body', bodyClassName)}
            style={bodyStyle}
            aria-busy={loading || undefined}
          >
            {error != null ? (
              <div className="mica-panel__error" role="alert">
                <div>{error}</div>
                {onRetry && (
                  <button type="button" className="mica-button" onClick={onRetry}>
                    {retryText ?? '重试'}
                  </button>
                )}
              </div>
            ) : (
              children
            )}
            {loading && (
              <div className="mica-panel__loading" role="status">
                <LoadingIcon className="mica-spin" />
                <span>{loadingText ?? locale.loadingText}</span>
              </div>
            )}
          </div>
          {footer != null && <footer className="mica-panel__footer">{footer}</footer>}
        </>
      )}
    </section>
  );
});
