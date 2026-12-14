import { useContext, useState } from 'react';
import type { CSSProperties, HTMLAttributes, MouseEvent, ReactNode } from 'react';
import { StarIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { FieldBindingContext } from './Form';

export interface RateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  value?: number;
  defaultValue?: number;
  count?: number;
  allowHalf?: boolean;
  allowClear?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  onChange?: (value: number) => void;
  icon?: ReactNode;
  emptyIcon?: ReactNode;
  tooltips?: string[];
  color?: string;
}

export function Rate({
  value,
  defaultValue = 0,
  count = 5,
  allowHalf = false,
  allowClear = true,
  readOnly = false,
  disabled = false,
  onChange,
  icon,
  emptyIcon,
  tooltips,
  color,
  className,
  style,
  ...props
}: RateProps) {
  const field = useContext(FieldBindingContext);
  const external =
    value !== undefined ? value : field?.value != null ? Number(field.value) : undefined;
  const [current, setCurrent] = useControllableState({
    value: external,
    defaultValue,
    onChange,
  });
  const [hover, setHover] = useState<number | null>(null);
  const display = hover ?? current;

  function itemValue(index: number, event: MouseEvent<HTMLButtonElement>) {
    if (!allowHalf) return index;
    const rect = event.currentTarget.getBoundingClientRect();
    const half = event.clientX < rect.left + rect.width / 2;
    return half ? index - 0.5 : index;
  }

  function choose(next: number) {
    if (disabled || readOnly) return;
    const normalized = allowClear && next === current ? 0 : next;
    setCurrent(normalized);
    field?.setValue(normalized);
  }

  return (
    <div
      {...props}
      className={cx('mica-rate', readOnly && 'is-readonly', disabled && 'is-disabled', className)}
      style={{
        ...style,
        ...(color ? ({ '--mica-rate-color': color } as CSSProperties) : undefined),
      }}
      role="radiogroup"
      aria-label="Rating"
      onMouseLeave={() => setHover(null)}
    >
      {Array.from({ length: count }, (_, index) => {
        const starValue = index + 1;
        const half = display >= starValue - 0.5 && display < starValue;
        const filled = display >= starValue;
        return (
          <button
            key={starValue}
            type="button"
            role="radio"
            aria-checked={current === starValue || (half && current === starValue - 0.5)}
            aria-label={tooltips?.[index] ?? `${starValue} ${starValue === 1 ? 'star' : 'stars'}`}
            title={tooltips?.[index]}
            tabIndex={readOnly || disabled ? -1 : current === starValue ? 0 : -1}
            disabled={disabled || readOnly}
            className={cx('mica-rate__item', filled && 'is-filled', half && 'is-half')}
            onMouseMove={(event) => {
              if (!readOnly && !disabled) setHover(itemValue(starValue, event));
            }}
            onClick={(event) => choose(itemValue(starValue, event))}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
                event.preventDefault();
                choose(Math.min(count, current + (allowHalf ? 0.5 : 1)));
              }
              if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
                event.preventDefault();
                choose(Math.max(0, current - (allowHalf ? 0.5 : 1)));
              }
            }}
          >
            <span className="mica-rate__icon">{icon ?? <StarIcon fill="currentColor" />}</span>
            <span className="mica-rate__empty">{emptyIcon ?? <StarIcon />}</span>
          </button>
        );
      })}
      <output className="mica-rate__value">{current}</output>
    </div>
  );
}
