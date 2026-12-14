import { forwardRef, useContext } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cx, useControllableState } from '../internal/utils';
import { FieldBindingContext } from './Form';

export interface SwitchButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'value' | 'onChange'
> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  checkedText?: string;
  uncheckedText?: string;
  loading?: boolean;
}

export const SwitchButton = forwardRef<HTMLButtonElement, SwitchButtonProps>(function SwitchButton(
  {
    checked,
    defaultChecked = false,
    onChange,
    checkedText,
    uncheckedText,
    loading = false,
    disabled,
    className,
    onClick,
    id,
    ...props
  },
  ref,
) {
  const field = useContext(FieldBindingContext);
  const [current, setCurrent] = useControllableState({
    value: checked !== undefined ? checked : (field ? Boolean(field.value) : undefined),
    defaultValue: defaultChecked,
  });
  return (
    <button
      {...props}
      ref={ref}
      id={id ?? field?.id}
      type="button"
      role="switch"
      aria-checked={current}
      className={cx('mica-switch', current && 'is-checked', className)}
      disabled={disabled || loading}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const next = !current;
        setCurrent(next);
        onChange?.(next);
        field?.setValue(next);
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        field?.blur();
      }}
    >
      <span className="mica-switch__text">{current ? checkedText : uncheckedText}</span>
      <span className="mica-switch__handle" />
    </button>
  );
});
