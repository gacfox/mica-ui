import { forwardRef, useContext } from 'react';
import type { ChangeEvent, CSSProperties, InputHTMLAttributes, ReactNode } from 'react';
import { CloseIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { useMica, type ComponentSize } from '../theme/MicaProvider';
import { FieldBindingContext } from './Form';

export interface TextBoxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'size' | 'prefix'
> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event?: ChangeEvent<HTMLInputElement>) => void;
  icon?: ReactNode;
  addonBefore?: ReactNode;
  addonAfter?: ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  invalid?: boolean;
  size?: ComponentSize;
  wrapperClassName?: string;
  wrapperStyle?: CSSProperties;
  bindToForm?: boolean;
}

export const TextBox = forwardRef<HTMLInputElement, TextBoxProps>(function TextBox(
  {
    value,
    defaultValue = '',
    onChange,
    icon,
    addonBefore,
    addonAfter,
    clearable = false,
    onClear,
    invalid = false,
    size,
    wrapperClassName,
    wrapperStyle,
    bindToForm = true,
    className,
    disabled,
    readOnly,
    onKeyDown,
    onBlur,
    id,
    ...props
  },
  ref,
) {
  const mica = useMica();
  const fieldContext = useContext(FieldBindingContext);
  const field = bindToForm ? fieldContext : null;
  const fieldValue = field && value === undefined ? String(field.value ?? '') : undefined;
  const [currentValue, setValue] = useControllableState({
    value: value ?? fieldValue,
    defaultValue,
    onChange,
  });
  const showClear = clearable && currentValue.length > 0 && !disabled && !readOnly;
  const isInvalid = invalid || Boolean(field?.error);

  return (
    <span
      className={cx(
        'mica-input-wrapper',
        `mica-input-wrapper--${size ?? mica.size}`,
        disabled && 'is-disabled',
        readOnly && 'is-readonly',
        isInvalid && 'is-invalid',
        wrapperClassName,
      )}
      style={wrapperStyle}
    >
      {addonBefore != null && (
        <span className="mica-input__addon mica-input__addon--before">{addonBefore}</span>
      )}
      {icon != null && <span className="mica-input__icon">{icon}</span>}
      <input
        {...props}
        ref={ref}
        id={id ?? field?.id}
        className={cx('mica-input', className)}
        value={currentValue}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={isInvalid || undefined}
        aria-describedby={field?.error ? `${field.id}-error` : props['aria-describedby']}
        onChange={(event) => {
          setValue(event.target.value);
          field?.setValue(event.target.value);
        }}
        onKeyDown={onKeyDown}
        onBlur={(event) => {
          onBlur?.(event);
          field?.blur();
        }}
      />
      {showClear && (
        <button
          type="button"
          className="mica-input__action"
          aria-label={mica.locale.clearText}
          onClick={() => {
            setValue('');
            field?.setValue('');
            onClear?.();
          }}
        >
          <CloseIcon size={13} />
        </button>
      )}
      {addonAfter != null && (
        <span className="mica-input__addon mica-input__addon--after">{addonAfter}</span>
      )}
    </span>
  );
});
