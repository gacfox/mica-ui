import { forwardRef } from 'react';
import { DateBox, type DateBoxProps } from './DateBox';

export type DateTimeSpinnerProps = DateBoxProps;

export const DateTimeSpinner = forwardRef<HTMLInputElement, DateBoxProps>(
  function DateTimeSpinner(props, ref) {
    return <DateBox {...props} ref={ref} showTime />;
  },
);
