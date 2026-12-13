import { useMemo, useState } from 'react';
import type { HTMLAttributes, Key, ReactNode } from 'react';
import { cx } from '../internal/utils';

export interface VirtualScrollProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  items: T[];
  itemHeight: number;
  height: number;
  overscan?: number;
  rowKey?: keyof T | ((row: T) => Key);
  children: (item: T, index: number) => ReactNode;
}

export function VirtualScroll<T>({
  items,
  itemHeight,
  height,
  overscan = 4,
  rowKey,
  children,
  className,
  onScroll,
  ...props
}: VirtualScrollProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const range = useMemo(() => {
    const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const end = Math.min(items.length, Math.ceil((scrollTop + height) / itemHeight) + overscan);
    return { start, end };
  }, [scrollTop, itemHeight, height, overscan, items.length]);
  return (
    <div
      {...props}
      className={cx('mica-virtual-scroll', className)}
      style={{ ...props.style, height, overflow: 'auto', position: 'relative' }}
      onScroll={(event) => {
        setScrollTop(event.currentTarget.scrollTop);
        onScroll?.(event);
      }}
    >
      <div style={{ height: items.length * itemHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${range.start * itemHeight}px)` }}>
          {items.slice(range.start, range.end).map((item, index) => {
            const actualIndex = range.start + index;
            const key = rowKey
              ? typeof rowKey === 'function'
                ? rowKey(item)
                : (item[rowKey] as Key)
              : actualIndex;
            return (
              <div key={key} style={{ height: itemHeight, overflow: 'hidden' }}>
                {children(item, actualIndex)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
