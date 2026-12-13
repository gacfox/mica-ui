import { forwardRef } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { WindowBase } from './Window';

export interface DialogProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: ReactNode;
  footer?: ReactNode;
  modal?: boolean;
  closable?: boolean;
  closeOnEscape?: boolean;
  closeOnMaskClick?: boolean;
  width?: number | string;
  bodyStyle?: CSSProperties;
}

export const Dialog = forwardRef<HTMLDivElement, DialogProps>(function Dialog(
  {
    open,
    onOpenChange,
    title,
    footer,
    modal = true,
    closable = true,
    closeOnEscape = true,
    closeOnMaskClick = true,
    width = 480,
    bodyStyle,
    className,
    children,
    ...props
  },
  ref,
) {
  return (
    <WindowBase
      {...props}
      ref={ref}
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      footer={footer}
      modal={modal}
      closable={closable}
      closeOnEscape={closeOnEscape}
      closeOnMaskClick={closeOnMaskClick}
      width={width}
      bodyStyle={bodyStyle}
      className={className}
      dialogMode
      centered
      draggable={false}
      resizable={false}
      maximizable={false}
      minimizable={false}
    >
      {children}
    </WindowBase>
  );
});
