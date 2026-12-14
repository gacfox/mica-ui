import { useContext } from 'react';
import type { ReactNode } from 'react';
import { cx, useControllableState } from '../internal/utils';
import { CheckBox } from './CheckBox';
import { FieldBindingContext } from './Form';

export interface CheckGroupOption {
  value: string | number;
  label: ReactNode;
  disabled?: boolean;
}

export interface CheckBoxGroupProps {
  options: CheckGroupOption[];
  value?: Array<string | number>;
  defaultValue?: Array<string | number>;
  onChange?: (values: Array<string | number>) => void;
  name?: string;
  direction?: 'horizontal' | 'vertical';
  disabled?: boolean;
  className?: string;
}

export function CheckBoxGroup({
  options,
  value,
  defaultValue = [],
  onChange,
  name,
  direction = 'horizontal',
  disabled = false,
  className,
}: CheckBoxGroupProps) {
  const field = useContext(FieldBindingContext);
  const external =
    value !== undefined
      ? value
      : field
        ? (field.value as Array<string | number> | undefined)
        : undefined;
  const [selected, setSelected] = useControllableState({ value: external, defaultValue });
  function toggle(optionValue: string | number) {
    const next = selected.includes(optionValue)
      ? selected.filter((item) => item !== optionValue)
      : [...selected, optionValue];
    setSelected(next);
    onChange?.(next);
    field?.setValue(next);
  }
  return (
    <div
      className={cx('mica-check-group', `mica-check-group--${direction}`, className)}
      role="group"
    >
      {options.map((option) => (
        <CheckBox
          key={option.value}
          name={name}
          checked={selected.includes(option.value)}
          disabled={disabled || option.disabled}
          bindToForm={false}
          onChange={() => toggle(option.value)}
        >
          {option.label}
        </CheckBox>
      ))}
    </div>
  );
}
