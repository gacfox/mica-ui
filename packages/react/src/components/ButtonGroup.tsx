import type { HTMLAttributes } from 'react';
import { cx } from '../internal/utils';

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  vertical?: boolean;
}

export function ButtonGroup({
  vertical = false,
  className,
  role = 'group',
  ...props
}: ButtonGroupProps) {
  return (
    <div
      {...props}
      role={role}
      className={cx('mica-button-group', vertical && 'mica-button-group--vertical', className)}
    />
  );
}
