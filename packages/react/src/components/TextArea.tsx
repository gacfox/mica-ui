import { forwardRef, useContext, useEffect, useRef } from 'react';
import type { ChangeEvent, CSSProperties, TextareaHTMLAttributes } from 'react';
import { cx, useControllableState } from '../internal/utils';
import { FieldBindingContext } from './Form';

export interface TextAreaAutoSize {
  minRows?: number;
  maxRows?: number;
}

export interface TextAreaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'value' | 'defaultValue' | 'onChange'
> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event?: ChangeEvent<HTMLTextAreaElement>) => void;
  autoSize?: boolean | TextAreaAutoSize;
  showCount?: boolean;
  resize?: 'none' | 'both' | 'horizontal' | 'vertical';
  invalid?: boolean;
  wrapperClassName?: string;
  wrapperStyle?: CSSProperties;
  bindToForm?: boolean;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  {
    value,
    defaultValue = '',
    onChange,
    autoSize = false,
    showCount = false,
    resize = 'vertical',
    invalid = false,
    wrapperClassName,
    wrapperStyle,
    bindToForm = true,
    className,
    disabled,
    readOnly,
    onBlur,
    id,
    rows = 3,
    maxLength,
    ...props
  },
  forwardedRef,
) {
  const fieldContext = useContext(FieldBindingContext);
  const field = bindToForm ? fieldContext : null;
  const innerRef = useRef<HTMLTextAreaElement | null>(null);
  const fieldValue = field && value === undefined ? String(field.value ?? '') : undefined;
  const [currentValue, setValue] = useControllableState({
    value: value ?? fieldValue,
    defaultValue,
    onChange,
  });
  const isInvalid = invalid || Boolean(field?.error);

  useEffect(() => {
    const element = innerRef.current;
    if (!element || !autoSize) return;
    const options = typeof autoSize === 'object' ? autoSize : {};
    const minRows = options.minRows ?? rows;
    const maxRows = options.maxRows;
    const styles = window.getComputedStyle(element);
    const lineHeight = Number.parseFloat(styles.lineHeight) || 20;
    const borderHeight =
      (Number.parseFloat(styles.borderTopWidth) || 0) +
      (Number.parseFloat(styles.borderBottomWidth) || 0);
    const minHeight = minRows * lineHeight + borderHeight;
    const maxHeight = maxRows ? maxRows * lineHeight + borderHeight : Number.POSITIVE_INFINITY;
    element.style.height = 'auto';
    const contentHeight = element.scrollHeight + borderHeight;
    element.style.height = `${Math.min(Math.max(contentHeight, minHeight), maxHeight)}px`;
    element.style.overflowY = contentHeight > maxHeight ? 'auto' : 'hidden';
  }, [currentValue, autoSize, rows]);

  return (
    <span
      className={cx(
        'mica-textarea-wrapper',
        disabled && 'is-disabled',
        readOnly && 'is-readonly',
        isInvalid && 'is-invalid',
        showCount && 'has-count',
        wrapperClassName,
      )}
      style={wrapperStyle}
    >
      <textarea
        {...props}
        ref={(node) => {
          innerRef.current = node;
          if (typeof forwardedRef === 'function') forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        id={id ?? field?.id}
        className={cx('mica-textarea', className)}
        value={currentValue}
        disabled={disabled}
        readOnly={readOnly}
        rows={rows}
        maxLength={maxLength}
        aria-invalid={isInvalid || undefined}
        aria-describedby={field?.error ? `${field.id}-error` : props['aria-describedby']}
        style={{ ...props.style, resize }}
        onChange={(event) => {
          setValue(event.target.value);
          field?.setValue(event.target.value);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          field?.blur();
        }}
      />
      {showCount && (
        <span className="mica-textarea__count" aria-live="polite">
          {currentValue.length}
          {maxLength !== undefined ? ` / ${maxLength}` : ''}
        </span>
      )}
    </span>
  );
});
