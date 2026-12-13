import type { HTMLAttributes } from 'react';
import { clamp, cx } from '../internal/utils';

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  showText?: boolean;
  status?: 'normal' | 'success' | 'danger';
}

export function ProgressBar({
  value = 0,
  max = 100,
  showText = true,
  status = 'normal',
  className,
  ...props
}: ProgressBarProps) {
  const percent = max <= 0 ? 0 : clamp((value / max) * 100, 0, 100);
  return (
    <div
      {...props}
      className={cx('mica-progress', `mica-progress--${status}`, className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <div className="mica-progress__bar" style={{ width: `${percent}%` }} />
      {showText && <span className="mica-progress__text">{Math.round(percent)}%</span>}
    </div>
  );
}
