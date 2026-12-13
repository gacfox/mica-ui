import type { CSSProperties, HTMLAttributes, Key, ReactNode } from 'react';
import { cx } from '../internal/utils';

export interface TimelineItem {
  key?: Key;
  title: ReactNode;
  content?: ReactNode;
  time?: ReactNode;
  icon?: ReactNode;
  color?: string;
  active?: boolean;
}

export interface TimelineProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  items: TimelineItem[];
  orientation?: 'vertical' | 'horizontal';
  reverse?: boolean;
  pending?: ReactNode;
  renderItem?: (item: TimelineItem, index: number) => ReactNode;
}

export function Timeline({
  items,
  orientation = 'vertical',
  reverse = false,
  pending,
  renderItem,
  className,
  ...props
}: TimelineProps) {
  const ordered = reverse ? [...items].reverse() : items;
  return (
    <div
      {...props}
      className={cx('mica-timeline', `mica-timeline--${orientation}`, className)}
      role="list"
    >
      {ordered.map((item, index) => (
        <div
          key={item.key ?? index}
          role="listitem"
          className={cx('mica-timeline__item', item.active && 'is-active')}
          style={
            item.color ? ({ '--mica-timeline-color': item.color } as CSSProperties) : undefined
          }
        >
          <div className="mica-timeline__rail">
            <span className="mica-timeline__dot">{item.icon}</span>
            {(index < ordered.length - 1 || pending != null) && (
              <span className="mica-timeline__line" aria-hidden="true" />
            )}
          </div>
          <div className="mica-timeline__content">
            {renderItem ? (
              renderItem(item, index)
            ) : (
              <>
                <div className="mica-timeline__heading">
                  <strong>{item.title}</strong>
                  {item.time != null && <time>{item.time}</time>}
                </div>
                {item.content != null && <div className="mica-timeline__body">{item.content}</div>}
              </>
            )}
          </div>
        </div>
      ))}
      {pending != null && (
        <div role="listitem" className="mica-timeline__item mica-timeline__item--pending">
          <div className="mica-timeline__rail">
            <span className="mica-timeline__dot" />
          </div>
          <div className="mica-timeline__content">{pending}</div>
        </div>
      )}
    </div>
  );
}
