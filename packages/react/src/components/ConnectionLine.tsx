import { useEffect, useId, useRef, useState } from 'react';
import type { RefObject, SVGProps } from 'react';
import { cx } from '../internal/utils';

export interface ConnectionPoint {
  x: number;
  y: number;
}

export type ConnectionAnchor = ConnectionPoint | RefObject<HTMLElement | null>;

export interface ConnectionLineProps extends Omit<SVGProps<SVGSVGElement>, 'from' | 'to'> {
  from: ConnectionAnchor;
  to: ConnectionAnchor;
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
  animated?: boolean;
  arrow?: boolean;
  curve?: boolean;
  markerSize?: number;
}

function pointOf(anchor: ConnectionAnchor, origin: DOMRect): ConnectionPoint {
  if ('current' in anchor) {
    const target = anchor.current?.getBoundingClientRect();
    if (!target) return { x: 0, y: 0 };
    return {
      x: target.left + target.width / 2 - origin.left,
      y: target.top + target.height / 2 - origin.top,
    };
  }
  return anchor;
}

export function ConnectionLine({
  from,
  to,
  color = 'var(--mica-primary-color)',
  strokeWidth = 1.5,
  dashed = false,
  animated = false,
  arrow = true,
  curve = true,
  markerSize = 7,
  className,
  style,
  ...props
}: ConnectionLineProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [points, setPoints] = useState<{ from: ConnectionPoint; to: ConnectionPoint }>({
    from: { x: 0, y: 0 },
    to: { x: 0, y: 0 },
  });
  const markerId = `mica-arrow-${useId().replaceAll(':', '')}`;

  useEffect(() => {
    const update = () => {
      const origin = svgRef.current?.getBoundingClientRect();
      if (!origin) return;
      setPoints({ from: pointOf(from, origin), to: pointOf(to, origin) });
    };
    update();
    const frame = requestAnimationFrame(update);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (observer) {
      if (!('current' in from) && typeof from === 'object') {
        // Coordinate anchors do not need observation.
      } else if (from.current) {
        observer.observe(from.current);
      }
      if ('current' in to && to.current) observer.observe(to.current);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      observer?.disconnect();
    };
  }, [from, to]);

  const { from: start, to: end } = points;
  const controlX = (start.x + end.x) / 2;
  const path = curve
    ? `M ${start.x} ${start.y} C ${controlX} ${start.y}, ${controlX} ${end.y}, ${end.x} ${end.y}`
    : `M ${start.x} ${start.y} L ${end.x} ${end.y}`;

  return (
    <svg
      {...props}
      ref={svgRef}
      className={cx(
        'mica-connection-line',
        dashed && 'is-dashed',
        animated && 'is-animated',
        className,
      )}
      style={{ ...style, color }}
      aria-hidden={props['aria-hidden'] ?? true}
    >
      {arrow && (
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth={markerSize}
            markerHeight={markerSize}
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
          </marker>
        </defs>
      )}
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeDasharray={dashed ? '5 4' : undefined}
        markerEnd={arrow ? `url(#${markerId})` : undefined}
      />
    </svg>
  );
}
