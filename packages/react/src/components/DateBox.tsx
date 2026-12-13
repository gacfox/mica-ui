import { forwardRef, useContext, useEffect, useRef, useState } from 'react';
import { Calendar, type CalendarProps } from './Calendar';
import { Button } from './Button';
import { TextBox, type TextBoxProps } from './TextBox';
import { TimeSpinner } from './TimeSpinner';
import { AnchorPopup } from '../internal/AnchorPopup';
import { CalendarIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { dateKey, parseDateKey, secondsToTime, timeToSeconds } from '../core/dateUtils';
import { FieldBindingContext } from './Form';
import { useMica } from '../theme/MicaProvider';

export interface DateBoxProps
  extends
    Omit<TextBoxProps, 'value' | 'defaultValue' | 'onChange' | 'min' | 'max'>,
    Pick<CalendarProps, 'min' | 'max' | 'disabledDate' | 'weekStartsOn'> {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  format?: (date: Date) => string;
  parse?: (text: string) => Date | null;
  showTime?: boolean;
  showSeconds?: boolean;
  okText?: string;
  closeText?: string;
}

export const DateBox = forwardRef<HTMLInputElement, DateBoxProps>(function DateBox(
  {
    value,
    defaultValue = null,
    onChange,
    format,
    parse,
    showTime = false,
    showSeconds = true,
    okText,
    closeText,
    min,
    max,
    disabledDate,
    weekStartsOn,
    ...props
  },
  ref,
) {
  const { locale } = useMica();
  const field = useContext(FieldBindingContext);
  const external = value !== undefined ? value : field ? (field.value as Date | null) : undefined;
  const [current, setCurrent] = useControllableState<Date | null>({
    value: external,
    defaultValue,
  });
  const [open, setOpen] = useState(false);
  const [parseError, setParseError] = useState(false);
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const formatDate = (date: Date | null) => {
    if (!date) return '';
    if (format) return format(date);
    if (showTime)
      return `${dateKey(date)} ${secondsToTime(date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds(), showSeconds)}`;
    return dateKey(date);
  };
  const [text, setText] = useState(formatDate(current));
  useEffect(() => {
    if (external !== undefined) {
      setText(formatDate(external));
      setParseError(false);
    }
  }, [external, format, showTime]);

  function parseText(text: string): Date | null {
    return (parse ?? parseDateKey)(text);
  }

  function commit(date: Date | null) {
    setParseError(false);
    setCurrent(date);
    setText(formatDate(date));
    onChange?.(date);
    field?.setValue(date);
  }

  return (
    <span ref={rootRef} className={cx('mica-date-box', props.wrapperClassName)}>
      <TextBox
        {...props}
        ref={ref}
        bindToForm={false}
        id={props.id ?? field?.id}
        invalid={props.invalid || parseError || Boolean(field?.error)}
        value={text}
        icon={<CalendarIcon />}
        onClick={() => setOpen(true)}
        onChange={(next) => {
          setText(next);
          if (!next) commit(null);
          else if (!showTime) {
            const parsed = parseText(next);
            if (parsed) commit(parsed);
            else setParseError(true);
          }
        }}
        onBlur={(event) => {
          if (!showTime && text) {
            const parsed = parseText(text);
            if (parsed) commit(parsed);
            else setParseError(true);
          }
          props.onBlur?.(event);
          field?.blur();
        }}
      />
      {parseError && (
        <span className="mica-date-box__error" role="alert">
          日期格式不正确
        </span>
      )}
      <AnchorPopup
        anchorRef={rootRef}
        open={open}
        onClose={() => setOpen(false)}
        className="mica-date-box__popup"
        closeOnOutsideClick
      >
        <Calendar
          value={current}
          min={min}
          max={max}
          disabledDate={disabledDate}
          weekStartsOn={weekStartsOn}
          onChange={(date) => {
            commit(date);
            if (!showTime) setOpen(false);
          }}
        />
        {showTime && (
          <TimeSpinner
            showSeconds={showSeconds}
            value={
              current
                ? secondsToTime(
                    current.getHours() * 3600 + current.getMinutes() * 60 + current.getSeconds(),
                    showSeconds,
                  )
                : '00:00:00'
            }
            onChange={(time) => {
              const date = current ? new Date(current) : new Date();
              const seconds = timeToSeconds(time) ?? 0;
              date.setHours(
                Math.floor(seconds / 3600),
                Math.floor((seconds % 3600) / 60),
                seconds % 60,
                0,
              );
              commit(date);
            }}
          />
        )}
        {showTime && (
          <div className="mica-date-box__actions">
            <Button size="small" onClick={() => setOpen(false)}>
              {closeText ?? locale.cancelText}
            </Button>
            <Button size="small" variant="primary" onClick={() => setOpen(false)}>
              {okText ?? locale.confirmText}
            </Button>
          </div>
        )}
      </AnchorPopup>
    </span>
  );
});
