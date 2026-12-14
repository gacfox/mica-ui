import { forwardRef, useContext } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { cx, useControllableState } from '../internal/utils';
import { FieldBindingContext } from './Form';

export interface CheckBoxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'checked' | 'defaultChecked' | 'size'
> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  children?: ReactNode;
  bindToForm?: boolean;
}

export const CheckBox = forwardRef<HTMLInputElement, CheckBoxProps>(function CheckBox(
  {
    checked,
    defaultChecked = false,
    onChange,
    children,
    className,
    disabled,
    bindToForm = true,
    onBlur,
    id,
    ...props
  },
  ref,
) {
  const fieldContext = useContext(FieldBindingContext);
  const field = bindToForm ? fieldContext : null;
  const [current, setCurrent] = useControllableState({
    value: checked !== undefined ? checked : (field ? Boolean(field.value) : undefined),
    defaultValue: defaultChecked,
  });
  return (
    <label className={cx('mica-check', disabled && 'is-disabled', className)}>
      <input
        {...props}
        ref={ref}
        id={id ?? field?.id}
        type="checkbox"
        checked={current}
        disabled={disabled}
        onChange={(event) => {
          setCurrent(event.target.checked);
          onChange?.(event.target.checked);
          field?.setValue(event.target.checked);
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
