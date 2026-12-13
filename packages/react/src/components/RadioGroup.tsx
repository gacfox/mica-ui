import { useContext, useId } from 'react';
import { cx, useControllableState } from '../internal/utils';
import { RadioButton } from './RadioButton';
import { FieldBindingContext } from './Form';
import type { CheckGroupOption } from './CheckBoxGroup';

export interface RadioGroupProps {
  options: CheckGroupOption[];
  value?: string | number | null;
  defaultValue?: string | number | null;
  onChange?: (value: string | number) => void;
  name?: string;
  direction?: 'horizontal' | 'vertical';
  disabled?: boolean;
  className?: string;
}

export function RadioGroup({
  options,
  value,
  defaultValue = null,
  onChange,
  name,
  direction = 'horizontal',
  disabled = false,
  className,
}: RadioGroupProps) {
  const generatedName = useId();
  const field = useContext(FieldBindingContext);
  const external =
    value !== undefined ? value : field ? (field.value as string | number | null) : undefined;
  const [current, setCurrent] = useControllableState({ value: external, defaultValue });
  function select(next: string | number) {
    setCurrent(next);
    onChange?.(next);
    field?.setValue(next);
  }
  return (
    <div
      className={cx('mica-check-group', `mica-check-group--${direction}`, className)}
      role="radiogroup"
    >
      {options.map((option) => (
        <RadioButton
          key={option.value}
          name={name ?? generatedName}
          value={option.value}
          checked={current === option.value}
          disabled={disabled || option.disabled}
          onChange={select}
        >
          {option.label}
        </RadioButton>
      ))}
    </div>
  );
}
