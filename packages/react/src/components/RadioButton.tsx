import { forwardRef, useContext } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { cx } from '../internal/utils';
import { FieldBindingContext } from './Form';

export interface RadioButtonProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'size' | 'value'
> {
  value: string | number;
  onChange?: (value: string | number) => void;
  children?: ReactNode;
}

export const RadioButton = forwardRef<HTMLInputElement, RadioButtonProps>(function RadioButton(
  { value, onChange, children, className, checked, defaultChecked, disabled, onBlur, id, ...props },
  ref,
) {
  const field = useContext(FieldBindingContext);
  const controlledChecked =
    checked !== undefined ? checked : field ? Object.is(field.value, value) : undefined;
  return (
    <label className={cx('mica-check', 'mica-radio', disabled && 'is-disabled', className)}>
      <input
        {...props}
        ref={ref}
        id={id ?? field?.id}
        type="radio"
        value={value}
        checked={controlledChecked}
        defaultChecked={controlledChecked === undefined ? defaultChecked : undefined}
        disabled={disabled}
        onChange={() => {
          if (value === undefined) return;
          onChange?.(value);
          field?.setValue(value);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          field?.blur();
        }}
      />
      <span className="mica-check__box" aria-hidden="true" />
      {children != null && <span className="mica-check__label">{children}</span>}
    </label>
  );
});
