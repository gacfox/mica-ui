import { forwardRef, useContext, useEffect, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ChevronDownIcon } from '../internal/icons';
import { clamp, useControllableState } from '../internal/utils';
import { FieldBindingContext } from './Form';
import { TextBox, type TextBoxProps } from './TextBox';

export interface NumberBoxProps extends Omit<
  TextBoxProps,
  'value' | 'defaultValue' | 'onChange' | 'type'
> {
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  prefix?: string;
  suffix?: string;
  groupSeparator?: string;
  decimalSeparator?: string;
  formatter?: (value: number | null) => string;
  parser?: (text: string) => number | null;
  filter?: (event: KeyboardEvent<HTMLInputElement>) => boolean;
  editable?: boolean;
  spinAlign?: 'left' | 'right';
  onSpinUp?: (value: number | null) => void;
  onSpinDown?: (value: number | null) => void;
}

export const NumberBox = forwardRef<HTMLInputElement, NumberBoxProps>(function NumberBox(
  {
    value,
    defaultValue = null,
    onChange,
    min = Number.NEGATIVE_INFINITY,
    max = Number.POSITIVE_INFINITY,
    step = 1,
    precision,
    prefix,
    suffix,
    groupSeparator = ',',
    decimalSeparator = '.',
    formatter,
    parser,
    filter,
    editable = true,
    spinAlign = 'right',
    onSpinUp,
    onSpinDown,
    onBlur,
    disabled,
    readOnly,
    addonBefore,
    addonAfter,
    ...props
  },
  ref,
) {
  const field = useContext(FieldBindingContext);
  const externalValue =
    value !== undefined ? value : field ? (field.value as number | null) : undefined;
  const [current, setCurrent] = useControllableState<number | null>({
    value: externalValue,
    defaultValue,
    onChange,
  });

  function format(number: number | null): string {
    if (number == null) return '';
    if (formatter) return formatter(number);
    const absolute = Math.abs(number).toFixed(precision ?? 0);
    const [integer, fraction] = absolute.split('.');
    const grouped = (integer ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator);
    return `${number < 0 ? '-' : ''}${grouped}${fraction ? `${decimalSeparator}${fraction}` : ''}`;
  }

  function parse(text: string): number | null {
    if (parser) return parser(text);
    if (!text.trim()) return null;
    const normalized = text.replaceAll(groupSeparator, '').replace(decimalSeparator, '.');
    const number = Number(normalized);
    return Number.isFinite(number) ? number : null;
  }

  const [text, setText] = useState(format(current));
  useEffect(() => {
    if (externalValue !== undefined) setText(format(externalValue));
  }, [externalValue, precision, formatter, groupSeparator, decimalSeparator]);

  function commit(number: number | null) {
    const normalized = number == null ? null : clamp(number, min, max);
    setCurrent(normalized);
    field?.setValue(normalized);
    setText(format(normalized));
    return normalized;
  }

  function increment(direction: number) {
    const base = current ?? 0;
    const next =
      precision !== undefined
        ? Number((base + step * direction).toFixed(precision))
        : base + step * direction;
    const normalized = commit(next);
    if (direction > 0) onSpinUp?.(normalized);
    else onSpinDown?.(normalized);
  }

  const steppers = (
    <span className="mica-number__buttons">
      <button
        type="button"
        tabIndex={-1}
        disabled={disabled || readOnly || (current != null && current >= max)}
        aria-label="Increase"
        onClick={() => increment(1)}
      >
        <ChevronDownIcon size={11} />
      </button>
      <button
        type="button"
        tabIndex={-1}
        disabled={disabled || readOnly || (current != null && current <= min)}
        aria-label="Decrease"
        onClick={() => increment(-1)}
      >
        <ChevronDownIcon size={11} />
      </button>
    </span>
  );

  return (
    <TextBox
      {...props}
      ref={ref}
      bindToForm={false}
      value={text}
      inputMode="decimal"
      disabled={disabled}
      readOnly={readOnly || !editable}
      onChange={(nextText) => {
        setText(nextText);
        if (!nextText.trim()) commit(null);
        else {
          const next = parse(nextText);
          if (next != null) {
            setCurrent(next);
            field?.setValue(next);
          }
        }
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (filter && !filter(event)) event.preventDefault();
      }}
      onBlur={(event) => {
        commit(parse(text) ?? current);
        onBlur?.(event);
      }}
      addonBefore={
        <>
          {spinAlign === 'left' && steppers}
          {prefix && <span className="mica-number__affix">{prefix}</span>}
          {addonBefore}
        </>
      }
      addonAfter={
        <>
          {addonAfter}
          {suffix && <span className="mica-number__affix">{suffix}</span>}
          {spinAlign === 'right' && steppers}
        </>
      }
    />
  );
});
