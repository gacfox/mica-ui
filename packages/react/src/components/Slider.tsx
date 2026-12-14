import { useContext } from 'react';
import type { CSSProperties, InputHTMLAttributes, ReactNode } from 'react';
import { clamp, cx, useControllableState } from '../internal/utils';
import { FieldBindingContext } from './Form';

export type SliderValue = number | [number, number];

export interface SliderTick {
  value: number;
  label?: ReactNode;
}

export interface SliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'size' | 'type'
> {
  value?: SliderValue;
  defaultValue?: SliderValue;
  onChange?: (value: SliderValue) => void;
  showValue?: boolean;
  range?: boolean;
  vertical?: boolean;
  ticks?: boolean | number | number[] | SliderTick[];
  formatValue?: (value: number) => ReactNode;
}

export function Slider({
  value,
  defaultValue = 0,
  onChange,
  showValue = false,
  range = false,
  vertical = false,
  ticks = false,
  formatValue,
  min = 0,
  max = 100,
  step = 1,
  className,
  disabled,
  onBlur,
  ...props
}: SliderProps) {
  const field = useContext(FieldBindingContext);
  const fieldValue = field?.value;
  const external =
    value ??
    (Array.isArray(fieldValue)
      ? (fieldValue as [number, number])
      : fieldValue != null
        ? Number(fieldValue)
        : undefined);
  const initial = Array.isArray(defaultValue)
    ? defaultValue
    : ([Math.min(Number(min), defaultValue), Math.max(Number(min), defaultValue)] as [
        number,
        number,
      ]);
  const [current, setCurrent] = useControllableState<SliderValue>({
    value: external,
    defaultValue: range ? initial : defaultValue,
  });
  const values: [number, number] = Array.isArray(current)
    ? current
    : [Number(min), Number(current)];
  const start = range ? Math.min(values[0], values[1]) : Number(min);
  const end = range ? Math.max(values[0], values[1]) : values[1];
  const numericMin = Number(min);
  const numericMax = Number(max);
  const span = numericMax - numericMin || 1;
  const progressStart = ((start - numericMin) / span) * 100;
  const progressEnd = ((end - numericMin) / span) * 100;

  function commit(next: SliderValue) {
    setCurrent(next);
    onChange?.(next);
    field?.setValue(next);
  }

  function setBoundary(index: 0 | 1, next: number) {
    if (!range) {
      commit(clamp(next, numericMin, numericMax));
      return;
    }
    const nextValues: [number, number] = [...values];
    nextValues[index] = next;
    if (index === 0 && next > values[1]) nextValues[1] = next;
    if (index === 1 && next < values[0]) nextValues[0] = next;
    commit(nextValues);
  }

  const tickValues: SliderTick[] = (() => {
    if (!ticks) return [];
    if (Array.isArray(ticks)) {
      return ticks.map((tick) => (typeof tick === 'number' ? { value: tick } : tick));
    }
    // step=1 等细粒度步进不应生成上百个密集刻度，默认最多 20 段，否则回退为 4 段
    const stepCount = Math.round(span / Number(step));
    const count =
      typeof ticks === 'number'
        ? Math.max(1, ticks)
        : Number(step) > 0 && stepCount >= 2 && stepCount <= 20
          ? stepCount
          : 4;
    return Array.from({ length: count + 1 }, (_, index) => ({
      value: numericMin + ((numericMax - numericMin) / count) * index,
    }));
  })();
  const hasTickLabels = tickValues.some((tick) => tick.label != null);

  const railStyle = {
    '--mica-slider-start': `${progressStart}%`,
    '--mica-slider-end': `${progressEnd}%`,
    '--mica-slider-progress': `${progressEnd}%`,
  } as CSSProperties;

  return (
    <span
      className={cx(
        'mica-slider',
        range && 'mica-slider--range',
        vertical && 'is-vertical',
        tickValues.length > 0 && 'has-ticks',
        hasTickLabels && 'has-tick-labels',
        disabled && 'is-disabled',
        className as string,
      )}
    >
      <span className="mica-slider__rail" style={railStyle}>
        <span className="mica-slider__fill" aria-hidden="true" />
        {range ? (
          <>
            <input
              {...props}
              type="range"
              value={values[0]}
              min={numericMin}
              max={values[1]}
              step={step}
              disabled={disabled}
              aria-label={props['aria-label'] ? `${props['aria-label']} start` : 'Range start'}
              onChange={(event) => setBoundary(0, Number(event.target.value))}
              onBlur={(event) => {
                onBlur?.(event);
                field?.blur();
              }}
            />
            <input
              type="range"
              value={values[1]}
              min={values[0]}
              max={numericMax}
              step={step}
              disabled={disabled}
              aria-label={props['aria-label'] ? `${props['aria-label']} end` : 'Range end'}
              onChange={(event) => setBoundary(1, Number(event.target.value))}
              onBlur={() => field?.blur()}
            />
          </>
        ) : (
          <input
            {...props}
            type="range"
            value={values[1]}
            min={numericMin}
            max={numericMax}
            step={step}
            disabled={disabled}
            onChange={(event) => commit(Number(event.target.value))}
            onBlur={(event) => {
              onBlur?.(event);
              field?.blur();
            }}
          />
        )}
        {tickValues.length > 0 && (
          <span className="mica-slider__ticks" aria-hidden="true">
            {tickValues.map((tick) => (
              <span
                key={tick.value}
                className="mica-slider__tick"
                style={
                  {
                    '--mica-slider-tick': `${((tick.value - numericMin) / span) * 100}%`,
                  } as CSSProperties
                }
              >
                {tick.label != null && (
                  <span className="mica-slider__tick-label">{tick.label}</span>
                )}
              </span>
            ))}
          </span>
        )}
      </span>
      {showValue && (
        <output>
          {range
            ? `${formatValue?.(values[0]) ?? values[0]} - ${formatValue?.(values[1]) ?? values[1]}`
            : (formatValue?.(values[1]) ?? values[1])}
        </output>
      )}
    </span>
  );
}
