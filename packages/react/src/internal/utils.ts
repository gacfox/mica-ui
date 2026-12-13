import { useCallback, useRef, useState } from 'react';

export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
}) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : innerValue;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const setValue = useCallback(
    (nextValue: T | ((previous: T) => T)) => {
      const resolved =
        typeof nextValue === 'function'
          ? (nextValue as (previous: T) => T)(currentValue)
          : nextValue;
      if (!isControlled) {
        setInnerValue(resolved);
      }
      if (!Object.is(resolved, currentValue)) {
        onChangeRef.current?.(resolved);
      }
    },
    [currentValue, isControlled],
  );

  return [currentValue, setValue] as const;
}

export function getDataValue<T>(row: T, field: keyof T | string): unknown {
  return String(field)
    .split('.')
    .reduce<unknown>((value, key) => {
      if (value !== null && typeof value === 'object') {
        return (value as Record<string, unknown>)[key];
      }
      return undefined;
    }, row);
}
