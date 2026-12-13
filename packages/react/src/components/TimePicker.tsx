import { forwardRef, useContext, useRef, useState } from 'react';
import { AnchorPopup } from '../internal/AnchorPopup';
import { ClockIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { useMica } from '../theme/MicaProvider';
import { FieldBindingContext } from './Form';
import { TextBox, type TextBoxProps } from './TextBox';
import { Button } from './Button';
import { secondsToTime, timeToSeconds } from '../core/dateUtils';

export interface TimePickerProps extends Omit<
  TextBoxProps,
  'value' | 'defaultValue' | 'onChange' | 'readOnly'
> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  showSeconds?: boolean;
  hour12?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  okText?: string;
  closeText?: string;
}

export const TimePicker = forwardRef<HTMLInputElement, TimePickerProps>(function TimePicker(
  {
    value,
    defaultValue = '00:00:00',
    onChange,
    showSeconds = true,
    hour12 = false,
    open,
    defaultOpen = false,
    onOpenChange,
    okText,
    closeText,
    ...props
  },
  ref,
) {
  const { locale } = useMica();
  const field = useContext(FieldBindingContext);
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const external = value !== undefined ? value : field ? String(field.value ?? '') : undefined;
  const [current, setCurrent] = useControllableState({ value: external, defaultValue });
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [draft, setDraft] = useState({ hour: 0, minute: 0, second: 0 });
  const totalSeconds = timeToSeconds(current) ?? 0;
  const currentHour = Math.floor(totalSeconds / 3600);
  const currentMinute = Math.floor((totalSeconds % 3600) / 60);
  const currentSecond = totalSeconds % 60;

  function openPanel() {
    setDraft({ hour: currentHour, minute: currentMinute, second: currentSecond });
    setOpen(true);
  }
  function commit() {
    const next = secondsToTime(draft.hour * 3600 + draft.minute * 60 + draft.second, showSeconds);
    setCurrent(next);
    onChange?.(next);
    field?.setValue(next);
    setOpen(false);
  }
  function displayHour(hour: number) {
    return hour12 ? hour % 12 || 12 : hour;
  }
  const inputValue = hour12
    ? `${String(displayHour(currentHour)).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}${showSeconds ? `:${String(currentSecond).padStart(2, '0')}` : ''} ${currentHour >= 12 ? 'PM' : 'AM'}`
    : secondsToTime(totalSeconds, showSeconds);

  return (
    <span ref={rootRef} className={cx('mica-time-picker', props.wrapperClassName)}>
      <TextBox
        {...props}
        ref={ref}
        bindToForm={false}
        id={props.id ?? field?.id}
        value={inputValue}
        readOnly
        icon={<ClockIcon />}
        onClick={openPanel}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === 'ArrowDown') openPanel();
          if (event.key === 'Escape') setOpen(false);
        }}
      />
      <AnchorPopup
        anchorRef={rootRef}
        open={isOpen}
        onClose={() => setOpen(false)}
        className="mica-time-picker__popup"
      >
        <div className="mica-time-picker__columns">
          <div className="mica-time-picker__column">
            {Array.from({ length: 24 }, (_, hour) => (
              <button
                key={hour}
                type="button"
                className={cx(draft.hour === hour && 'is-selected')}
                onClick={() => setDraft({ ...draft, hour })}
              >
                {String(displayHour(hour)).padStart(2, '0')}
              </button>
            ))}
          </div>
          <div className="mica-time-picker__column">
            {Array.from({ length: 60 }, (_, minute) => (
              <button
                key={minute}
                type="button"
                className={cx(draft.minute === minute && 'is-selected')}
                onClick={() => setDraft({ ...draft, minute })}
              >
                {String(minute).padStart(2, '0')}
              </button>
            ))}
          </div>
          {showSeconds && (
            <div className="mica-time-picker__column">
              {Array.from({ length: 60 }, (_, second) => (
                <button
                  key={second}
                  type="button"
                  className={cx(draft.second === second && 'is-selected')}
                  onClick={() => setDraft({ ...draft, second })}
                >
                  {String(second).padStart(2, '0')}
                </button>
              ))}
            </div>
          )}
          {hour12 && (
            <div className="mica-time-picker__column">
              {['AM', 'PM'].map((period) => (
                <button
                  key={period}
                  type="button"
                  className={cx((draft.hour >= 12 ? 'PM' : 'AM') === period && 'is-selected')}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      hour:
                        period === 'AM' && draft.hour >= 12
                          ? draft.hour - 12
                          : period === 'PM' && draft.hour < 12
                            ? draft.hour + 12
                            : draft.hour,
                    })
                  }
                >
                  {period}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="mica-time-picker__actions">
          <Button size="small" onClick={() => setOpen(false)}>
            {closeText ?? locale.cancelText}
          </Button>
          <Button size="small" variant="primary" onClick={commit}>
            {okText ?? locale.confirmText}
          </Button>
        </div>
      </AnchorPopup>
    </span>
  );
});
