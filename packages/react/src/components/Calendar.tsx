import { Fragment, useMemo } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import {
  addDays,
  addMonths,
  dateKey,
  isAfterDay,
  isBeforeDay,
  isSameDay,
  startOfDay,
} from '../core/dateUtils';
import { useMica } from '../theme/MicaProvider';

export interface CalendarProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date) => void;
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  min?: Date;
  max?: Date;
  disabledDate?: (date: Date) => boolean;
  weekStartsOn?: 0 | 1;
  renderDate?: (date: Date) => ReactNode;
  showWeekNumber?: boolean;
  weekNumber?: (date: Date) => number;
}

function isoWeekNumber(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function Calendar({
  value,
  defaultValue = null,
  onChange,
  month,
  defaultMonth,
  onMonthChange,
  min,
  max,
  disabledDate,
  weekStartsOn = 1,
  renderDate,
  showWeekNumber = false,
  weekNumber = isoWeekNumber,
  className,
  ...props
}: CalendarProps) {
  const { locale } = useMica();
  const [selected, setSelected] = useControllableState<Date | null>({
    value,
    defaultValue,
    onChange: (date) => {
      if (date) onChange?.(date);
    },
  });
  const [visibleMonth, setVisibleMonth] = useControllableState({
    value: month,
    defaultValue: defaultMonth ?? selected ?? new Date(),
    onChange: onMonthChange,
  });
  const monthStart = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const offset = (monthStart.getDay() - weekStartsOn + 7) % 7;
  const gridStart = addDays(monthStart, -offset);
  const days = Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
  const weeks = Array.from({ length: 6 }, (_, index) => days.slice(index * 7, index * 7 + 7));
  const weekdays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const date = new Date(2024, 0, 7 + ((weekStartsOn + index) % 7));
        return new Intl.DateTimeFormat(locale.locale, { weekday: 'short' }).format(date);
      }),
    [locale.locale, weekStartsOn],
  );
  const disabled = (date: Date) =>
    Boolean(
      (min && isBeforeDay(date, min)) || (max && isAfterDay(date, max)) || disabledDate?.(date),
    );

  return (
    <div {...props} className={cx('mica-calendar', showWeekNumber && 'has-week-number', className)}>
      <div className="mica-calendar__header">
        <button
          type="button"
          className="mica-icon-button"
          aria-label="Previous year"
          onClick={() => setVisibleMonth(addMonths(visibleMonth, -12))}
        >
          <ChevronLeftIcon />
          <ChevronLeftIcon />
        </button>
        <button
          type="button"
          className="mica-icon-button"
          aria-label="Previous month"
          onClick={() => setVisibleMonth(addMonths(visibleMonth, -1))}
        >
          <ChevronLeftIcon />
        </button>
        <strong>
          {new Intl.DateTimeFormat(locale.locale, { year: 'numeric', month: 'long' }).format(
            visibleMonth,
          )}
        </strong>
        <button
          type="button"
          className="mica-icon-button"
          aria-label="Next month"
          onClick={() => setVisibleMonth(addMonths(visibleMonth, 1))}
        >
          <ChevronRightIcon />
        </button>
        <button
          type="button"
          className="mica-icon-button"
          aria-label="Next year"
          onClick={() => setVisibleMonth(addMonths(visibleMonth, 12))}
        >
          <ChevronRightIcon />
          <ChevronRightIcon />
        </button>
      </div>
      <div className="mica-calendar__weekdays" role="row">
        {showWeekNumber && <span role="columnheader" aria-label="Week number" />}
        {weekdays.map((day, index) => (
          <span role="columnheader" key={`${day}-${index}`}>
            {day}
          </span>
        ))}
      </div>
      <div className="mica-calendar__grid" role="grid" aria-label="Calendar dates">
        {weeks.map((week) => (
          <Fragment key={dateKey(week[0]!)}>
            {showWeekNumber && (
              <span className="mica-calendar__week-number" role="rowheader">
                {weekNumber(week[0]!)}
              </span>
            )}
            {week.map((date) => {
              const isSelected = isSameDay(date, selected);
              const isToday = isSameDay(date, startOfDay(new Date()));
              return (
                <button
                  type="button"
                  role="gridcell"
                  key={dateKey(date)}
                  data-date={dateKey(date)}
                  className={cx(
                    'mica-calendar__date',
                    date.getMonth() !== visibleMonth.getMonth() && 'is-outside',
                    isToday && 'is-today',
                    isSelected && 'is-selected',
                  )}
                  aria-selected={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  disabled={disabled(date)}
                  onClick={() => {
                    const next = new Date(date);
                    if (selected)
                      next.setHours(
                        selected.getHours(),
                        selected.getMinutes(),
                        selected.getSeconds(),
                        selected.getMilliseconds(),
                      );
                    setSelected(next);
                  }}
                >
                  {renderDate ? renderDate(date) : date.getDate()}
                </button>
              );
            })}
          </Fragment>
        ))}
      </div>
      <div className="mica-calendar__footer">
        <button
          type="button"
          onClick={() => {
            const today = new Date();
            setVisibleMonth(today);
            if (!disabled(today)) setSelected(today);
          }}
        >
          {locale.todayText}
        </button>
      </div>
    </div>
  );
}
