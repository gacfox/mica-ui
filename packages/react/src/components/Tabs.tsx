import { Children, isValidElement, useEffect, useId, useRef } from 'react';
import type { HTMLAttributes, KeyboardEvent, MouseEvent, ReactElement, ReactNode } from 'react';
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CloseIcon,
  PlusIcon,
} from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { useMica } from '../theme/MicaProvider';

export type TabsPosition = 'top' | 'bottom' | 'left' | 'right';

export interface TabPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tabKey: string;
  title: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  closable?: boolean;
}

export function TabPanel({
  children,
  tabKey: _tabKey,
  title: _title,
  icon: _icon,
  disabled: _disabled,
  closable: _closable,
  ...props
}: TabPanelProps) {
  return <div {...props}>{children}</div>;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  children?: ReactNode;
  activeKey?: string;
  defaultActiveKey?: string;
  onChange?: (activeKey: string) => void;
  onClose?: (key: string) => void;
  onBeforeClose?: (key: string) => boolean | Promise<boolean>;
  onTabContextMenu?: (event: MouseEvent<HTMLElement>, key: string) => void;
  onAdd?: () => void;
  addable?: boolean;
  closable?: boolean;
  keepAlive?: boolean;
  tools?: ReactNode;
  tabPosition?: TabsPosition;
  scrollable?: boolean;
  scrollStep?: number;
}

export function Tabs({
  children,
  activeKey,
  defaultActiveKey,
  onChange,
  onClose,
  onBeforeClose,
  onTabContextMenu,
  onAdd,
  addable = false,
  closable,
  keepAlive = false,
  tools,
  tabPosition = 'top',
  scrollable = false,
  scrollStep = 160,
  className,
  ...props
}: TabsProps) {
  const { locale } = useMica();
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const panels = Children.toArray(children).filter((child): child is ReactElement<TabPanelProps> =>
    isValidElement<TabPanelProps>(child),
  );
  const firstKey = panels.find((panel) => !panel.props.disabled)?.props.tabKey ?? '';
  const [currentKey, setCurrentKey] = useControllableState({
    value: activeKey,
    defaultValue: defaultActiveKey ?? firstKey,
    onChange,
  });
  const vertical = tabPosition === 'left' || tabPosition === 'right';

  useEffect(() => {
    const index = panels.findIndex((panel) => panel.props.tabKey === currentKey);
    const target = tabRefs.current[index];
    target?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [currentKey, panels]);

  async function requestClose(key: string) {
    const allowed = onBeforeClose ? await onBeforeClose(key) : true;
    if (allowed !== false) onClose?.(key);
  }

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const previousKey = vertical ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = vertical ? 'ArrowDown' : 'ArrowRight';
    if (
      ![
        previousKey,
        nextKey,
        'Home',
        'End',
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
      ].includes(event.key)
    ) {
      return;
    }
    event.preventDefault();
    const enabled = panels
      .map((panel, panelIndex) => ({ panel, panelIndex }))
      .filter(({ panel }) => !panel.props.disabled);
    const current = enabled.findIndex(({ panelIndex }) => panelIndex === index);
    let target = enabled[0];
    if (
      event.key === previousKey ||
      (!vertical && event.key === 'ArrowLeft') ||
      (vertical && event.key === 'ArrowUp')
    ) {
      target = enabled[(current - 1 + enabled.length) % enabled.length];
    }
    if (
      event.key === nextKey ||
      (!vertical && event.key === 'ArrowRight') ||
      (vertical && event.key === 'ArrowDown')
    ) {
      target = enabled[(current + 1) % enabled.length];
    }
    if (event.key === 'End') target = enabled[enabled.length - 1];
    if (target) {
      const key = target.panel.props.tabKey;
      setCurrentKey(key);
      tabRefs.current[target.panelIndex]?.focus();
    }
  }

  function scrollTabs(direction: -1 | 1) {
    const element = scrollerRef.current;
    if (!element) return;
    const options: ScrollToOptions = vertical
      ? { top: direction * scrollStep, behavior: 'smooth' }
      : { left: direction * scrollStep, behavior: 'smooth' };
    element.scrollBy?.(options);
  }

  const scrollBefore = (
    <button
      type="button"
      className="mica-icon-button mica-tabs__scroll"
      aria-label={vertical ? 'Scroll tabs up' : 'Scroll tabs left'}
      tabIndex={-1}
      onClick={() => scrollTabs(-1)}
    >
      {vertical ? <ChevronUpIcon /> : <ChevronLeftIcon />}
    </button>
  );
  const scrollAfter = (
    <button
      type="button"
      className="mica-icon-button mica-tabs__scroll"
      aria-label={vertical ? 'Scroll tabs down' : 'Scroll tabs right'}
      tabIndex={-1}
      onClick={() => scrollTabs(1)}
    >
      {vertical ? <ChevronDownIcon /> : <ChevronRightIcon />}
    </button>
  );

  return (
    <div {...props} className={cx('mica-tabs', `mica-tabs--${tabPosition}`, className)}>
      <div className="mica-tabs__bar">
        {scrollable && scrollBefore}
        <div
          ref={scrollerRef}
          className="mica-tabs__scroller"
          role="tablist"
          aria-orientation={vertical ? 'vertical' : 'horizontal'}
        >
          {panels.map((panel, index) => {
            const { tabKey, title, icon, disabled, closable: tabClosable } = panel.props;
            const selected = currentKey === tabKey;
            const canClose = tabClosable ?? closable ?? false;
            return (
              <div
                className={cx('mica-tabs__tab-wrap', selected && 'is-selected')}
                key={tabKey}
                onContextMenu={(event) => {
                  if (!onTabContextMenu) return;
                  event.preventDefault();
                  onTabContextMenu(event, tabKey);
                }}
              >
                <button
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  id={`${baseId}-tab-${tabKey}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel-${tabKey}`}
                  tabIndex={selected ? 0 : -1}
                  disabled={disabled}
                  className="mica-tabs__tab"
                  onClick={() => setCurrentKey(tabKey)}
                  onKeyDown={(event) => handleKeys(event, index)}
                >
                  {icon}
                  <span>{title}</span>
                </button>
                {canClose && (
                  <button
                    type="button"
                    className="mica-tabs__close"
                    aria-label={`${locale.closeText} ${typeof title === 'string' ? title : tabKey}`}
                    disabled={disabled}
                    onClick={(event) => {
                      event.stopPropagation();
                      void requestClose(tabKey);
                    }}
                  >
                    <CloseIcon size={12} />
                  </button>
                )}
              </div>
            );
          })}
          {addable && (
            <button
              type="button"
              className="mica-icon-button mica-tabs__add"
              aria-label="Add tab"
              onClick={onAdd}
            >
              <PlusIcon />
            </button>
          )}
        </div>
        {scrollable && scrollAfter}
        {tools && <div className="mica-tabs__tools">{tools}</div>}
      </div>
      <div className="mica-tabs__content">
        {panels.map((panel) => {
          const {
            tabKey,
            title: _title,
            icon: _icon,
            disabled: _disabled,
            closable: _closable,
            className: panelClassName,
            ...panelProps
          } = panel.props;
          const selected = currentKey === tabKey;
          return keepAlive || selected ? (
            <div
              {...panelProps}
              key={tabKey}
              id={`${baseId}-panel-${tabKey}`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${tabKey}`}
              aria-hidden={!selected || undefined}
              hidden={!selected}
              className={cx('mica-tabs__panel', selected && 'is-active', panelClassName)}
            />
          ) : null;
        })}
      </div>
    </div>
  );
}
