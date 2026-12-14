import { forwardRef, useContext, useEffect, useState } from 'react';
import { ChevronDownIcon } from '../internal/icons';
import { clamp, useControllableState } from '../internal/utils';
import { secondsToTime, timeToSeconds } from '../core/dateUtils';
import { FieldBindingContext } from './Form';
import { TextBox, type TextBoxProps } from './TextBox';

export interface TimeSpinnerProps extends Omit<
  TextBoxProps,
  'value' | 'defaultValue' | 'onChange'
> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  min?: string;
  max?: string;
  step?: number;
  showSeconds?: boolean;
}

export const TimeSpinner = forwardRef<HTMLInputElement, TimeSpinnerProps>(function TimeSpinner(
  {
    value,
    defaultValue = '00:00:00',
    onChange,
    min = '00:00:00',
    max = '23:59:59',
    step = 60,
    showSeconds = true,
    disabled,
    readOnly,
    onBlur,
    ...props
  },
  ref,
) {
  const field = useContext(FieldBindingContext);
  const external =
    value !== undefined ? value : field?.value != null ? String(field.value) : undefined;
  const [current, setCurrent] = useControllableState({ value: external, defaultValue });
  const [text, setText] = useState(current);
  useEffect(() => {
    if (external !== undefined) setText(external);
  }, [external]);
  const minSeconds = timeToSeconds(min) ?? 0;
  const maxSeconds = timeToSeconds(max) ?? 86_399;

  function commit(nextText: string) {
    const seconds = timeToSeconds(nextText);
    if (seconds == null) return;
    const next = secondsToTime(clamp(seconds, minSeconds, maxSeconds), showSeconds);
    setCurrent(next);
    setText(next);
    onChange?.(next);
    field?.setValue(next);
  }

  function increment(direction: number) {
    commit(secondsToTime((timeToSeconds(current) ?? 0) + step * direction, showSeconds));
  }

  return (
    <TextBox
      {...props}
      ref={ref}
      bindToForm={false}
      value={text}
      disabled={disabled}
      readOnly={readOnly}
      onChange={(next) => {
        setText(next);
        if (timeToSeconds(next) != null) commit(next);
      }}
      onBlur={(event) => {
        commit(text);
        onBlur?.(event);
        field?.blur();
      }}
      addonAfter={
        <span className="mica-number__buttons">
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled || readOnly}
            aria-label="Increase time"
            onClick={() => increment(1)}
          >
            <ChevronDownIcon size={11} />
          </button>
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled || readOnly}
            aria-label="Decrease time"
            onClick={() => increment(-1)}
          >
            <ChevronDownIcon size={11} />
          </button>
        </span>
      }
    />
  );
});
