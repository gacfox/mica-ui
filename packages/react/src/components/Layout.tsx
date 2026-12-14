import { Children, cloneElement, isValidElement, useRef, useState } from 'react';
import type {
  CSSProperties,
  HTMLAttributes,
  KeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode,
} from 'react';
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
} from '../internal/icons';
import { clamp, cx } from '../internal/utils';
import { Panel, type PanelProps } from './Panel';

export type LayoutRegion = 'north' | 'south' | 'west' | 'east' | 'center';

export interface LayoutPanelProps extends PanelProps {
  region: LayoutRegion;
  size?: number | string;
  minSize?: number;
  maxSize?: number;
  collapsedSize?: number;
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  resizable?: boolean;
  onSizeChange?: (size: number) => void;
}

export function LayoutPanel({
  region,
  size: _size,
  minSize: _minSize,
  maxSize: _maxSize,
  collapsedSize: _collapsedSize,
  collapsible: _collapsible,
  collapsed = false,
  defaultCollapsed: _defaultCollapsed,
  onCollapsedChange: _onCollapsedChange,
  resizable: _resizable,
  onSizeChange: _onSizeChange,
  className,
  ...props
}: LayoutPanelProps) {
  return (
    <Panel
      {...props}
      className={cx(
        'mica-layout__panel',
        `mica-layout__panel--${region}`,
        collapsed && 'is-collapsed',
        className,
      )}
      data-collapsed={collapsed || undefined}
    />
  );
}

export interface LayoutProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  resizable?: boolean;
  gutterSize?: number;
  onPanelResize?: (region: LayoutRegion, size: number) => void;
}

interface DragState {
  region: LayoutRegion;
  start: number;
  size: number;
  direction: 1 | -1;
  panel: LayoutPanelProps;
}

const fallbackSizes: Record<'north' | 'south' | 'west' | 'east', number> = {
  north: 48,
  south: 48,
  west: 240,
  east: 240,
};

function cssSize(value: number | string | undefined, fallback: number): string {
  return typeof value === 'number' ? `${value}px` : (value ?? `${fallback}px`);
}

function panelsFrom(children: ReactNode): ReactElement<LayoutPanelProps>[] {
  return Children.toArray(children).filter((child): child is ReactElement<LayoutPanelProps> =>
    isValidElement<LayoutPanelProps>(child),
  );
}

export function Layout({
  children,
  className,
  style,
  resizable = true,
  gutterSize = 5,
  onPanelResize,
  ...props
}: LayoutProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<DragState | null>(null);
  const panels = panelsFrom(children);
  const get = (region: LayoutRegion) => panels.find((panel) => panel.props.region === region);
  const west = get('west');
  const east = get('east');
  const north = get('north');
  const south = get('south');
  const [sizes, setSizes] = useState<Partial<Record<LayoutRegion, number | string>>>({});
  const [collapsed, setCollapsed] = useState<Partial<Record<LayoutRegion, boolean>>>({});

  const sizeOf = (
    panel: ReactElement<LayoutPanelProps> | undefined,
  ): number | string | undefined => {
    if (!panel) return undefined;
    // 拖拽后的内部尺寸优先；size 作为初始尺寸使用
    return sizes[panel.props.region] ?? panel.props.size;
  };
  const isCollapsed = (panel: ReactElement<LayoutPanelProps> | undefined): boolean => {
    if (!panel) return false;
    return (
      panel.props.collapsed ??
      collapsed[panel.props.region] ??
      panel.props.defaultCollapsed ??
      false
    );
  };
  const trackSize = (
    panel: ReactElement<LayoutPanelProps> | undefined,
    region: 'north' | 'south' | 'west' | 'east',
  ): string => {
    if (!panel) return '0px';
    if (isCollapsed(panel)) return `${panel.props.collapsedSize ?? 30}px`;
    return cssSize(sizeOf(panel), fallbackSizes[region]);
  };
  const gridStyle: CSSProperties = {
    gridTemplateAreas: '"north north north" "west center east" "south south south"',
    gridTemplateColumns: `${trackSize(west, 'west')} minmax(0, 1fr) ${trackSize(east, 'east')}`,
    gridTemplateRows: `${trackSize(north, 'north')} minmax(0, 1fr) ${trackSize(south, 'south')}`,
  };

  function measure(region: LayoutRegion, axis: 'x' | 'y'): number {
    const panel = rootRef.current?.querySelector<HTMLElement>(`.mica-layout__panel--${region}`);
    const rect = panel?.getBoundingClientRect();
    const measured = axis === 'x' ? rect?.width : rect?.height;
    if (measured) return measured;
    const target = get(region);
    const configured = sizeOf(target);
    if (typeof configured === 'number') return configured;
    if (typeof configured === 'string' && configured.endsWith('px'))
      return Number.parseFloat(configured);
    return fallbackSizes[region as 'north' | 'south' | 'west' | 'east'];
  }

  function applySize(panel: ReactElement<LayoutPanelProps>, size: number) {
    const region = panel.props.region;
    setSizes((current) => ({ ...current, [region]: size }));
    panel.props.onSizeChange?.(size);
    onPanelResize?.(region, size);
  }

  function toggleCollapse(panel: ReactElement<LayoutPanelProps>) {
    const region = panel.props.region;
    const next = !isCollapsed(panel);
    setCollapsed((current) => ({ ...current, [region]: next }));
    panel.props.onCollapsedChange?.(next);
  }

  function beginDrag(
    event: ReactPointerEvent<HTMLDivElement>,
    panel: ReactElement<LayoutPanelProps>,
  ) {
    if (
      !resizable ||
      panel.props.resizable === false ||
      isCollapsed(panel) ||
      event.button !== 0 ||
      (event.target as Element).closest('button')
    )
      return;
    const region = panel.props.region;
    const horizontal = region === 'west' || region === 'east';
    const start = horizontal ? event.clientX : event.clientY;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      region,
      start,
      size: measure(region, horizontal ? 'x' : 'y'),
      direction: region === 'west' || region === 'north' ? 1 : -1,
      panel: panel.props,
    };
  }

  function moveDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const horizontal = start.region === 'west' || start.region === 'east';
    const current = horizontal ? event.clientX : event.clientY;
    const delta = (current - start.start) * start.direction;
    const min = start.panel.minSize ?? (horizontal ? 72 : 24);
    const max = start.panel.maxSize ?? Number.POSITIVE_INFINITY;
    const size = Math.round(clamp(start.size + delta, min, max));
    const panel = get(start.region);
    if (panel) applySize(panel, size);
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    drag.current = null;
  }

  function resizeByKeyboard(
    event: KeyboardEvent<HTMLDivElement>,
    panel: ReactElement<LayoutPanelProps>,
  ) {
    const region = panel.props.region;
    const horizontal = region === 'west' || region === 'east';
    const canResize = resizable && panel.props.resizable !== false;
    if (
      !canResize ||
      (horizontal && !['ArrowLeft', 'ArrowRight'].includes(event.key)) ||
      (!horizontal && !['ArrowUp', 'ArrowDown'].includes(event.key))
    ) {
      if (event.key === 'Enter' || event.key === ' ') {
        if (panel.props.collapsible) {
          event.preventDefault();
          toggleCollapse(panel);
        }
      }
      return;
    }
    event.preventDefault();
    if (isCollapsed(panel)) {
      toggleCollapse(panel);
      return;
    }
    const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const delta = direction * (region === 'west' || region === 'north' ? 10 : -10);
    const min = panel.props.minSize ?? (horizontal ? 72 : 24);
    const max = panel.props.maxSize ?? Number.POSITIVE_INFINITY;
    const size = measure(region, horizontal ? 'x' : 'y');
    applySize(panel, Math.round(clamp(size + delta, min, max)));
  }

  function splitter(panel: ReactElement<LayoutPanelProps>) {
    const region = panel.props.region;
    if (!['west', 'east', 'north', 'south'].includes(region)) return null;
    const horizontal = region === 'west' || region === 'east';
    const canResize = resizable && panel.props.resizable !== false;
    // 既不可拖拽也不可折叠时，不渲染分隔条，避免误导性的拖拽光标
    if (!canResize && !panel.props.collapsible) return null;
    const currentCollapsed = isCollapsed(panel);
    const currentSize = currentCollapsed
      ? `${panel.props.collapsedSize ?? 30}px`
      : trackSize(panel, region as 'north');
    const northSize = north ? trackSize(north, 'north') : '0px';
    const southSize = south ? trackSize(south, 'south') : '0px';
    const westSize = west ? trackSize(west, 'west') : '0px';
    const eastSize = east ? trackSize(east, 'east') : '0px';
    const position: CSSProperties =
      region === 'west'
        ? { left: currentSize, top: northSize, bottom: southSize, width: gutterSize }
        : region === 'east'
          ? { right: currentSize, top: northSize, bottom: southSize, width: gutterSize }
          : region === 'north'
            ? { top: currentSize, left: westSize, right: eastSize, height: gutterSize }
            : { bottom: currentSize, left: westSize, right: eastSize, height: gutterSize };
    const collapseIcon = currentCollapsed ? (
      region === 'west' ? (
        <ChevronRightIcon size={11} />
      ) : region === 'east' ? (
        <ChevronLeftIcon size={11} />
      ) : region === 'north' ? (
        <ChevronDownIcon size={11} />
      ) : (
        <ChevronUpIcon size={11} />
      )
    ) : region === 'west' ? (
      <ChevronLeftIcon size={11} />
    ) : region === 'east' ? (
      <ChevronRightIcon size={11} />
    ) : region === 'north' ? (
      <ChevronUpIcon size={11} />
    ) : (
      <ChevronDownIcon size={11} />
    );
    return (
      <div
        key={`splitter-${region}`}
        role="separator"
        aria-orientation={horizontal ? 'vertical' : 'horizontal'}
        aria-label={`Resize ${region} panel`}
        aria-disabled={canResize ? undefined : true}
        aria-valuenow={
          currentCollapsed ? 0 : Number.parseInt(trackSize(panel, region as 'north'), 10)
        }
        aria-valuemin={0}
        aria-valuemax={panel.props.maxSize}
        tabIndex={0}
        className={cx(
          'mica-layout__splitter',
          `mica-layout__splitter--${region}`,
          currentCollapsed && 'is-collapsed',
          !canResize && 'is-static',
        )}
        style={position}
        onPointerDown={(event) => beginDrag(event, panel)}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={() => panel.props.collapsible && toggleCollapse(panel)}
        onKeyDown={(event) => resizeByKeyboard(event, panel)}
      >
        {panel.props.collapsible && (
          <button
            type="button"
            className="mica-layout__collapse"
            aria-label={currentCollapsed ? `Expand ${region} panel` : `Collapse ${region} panel`}
            tabIndex={-1}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => toggleCollapse(panel)}
          >
            {collapseIcon}
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      {...props}
      ref={rootRef}
      className={cx('mica-layout', className)}
      style={{ ...gridStyle, ...style }}
    >
      {panels.map((panel) => {
        const currentCollapsed = isCollapsed(panel);
        return cloneElement(panel, {
          key: panel.key ?? panel.props.region,
          collapsed: currentCollapsed,
          style: {
            ...panel.props.style,
            gridArea: panel.props.region,
            width: 'auto',
            height: 'auto',
          },
        });
      })}
      {[west, east, north, south].map((panel) => (panel ? splitter(panel) : null))}
    </div>
  );
}
