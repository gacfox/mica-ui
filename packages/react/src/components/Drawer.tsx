import { forwardRef } from 'react';
import type { CSSProperties } from 'react';
import { cx } from '../internal/utils';
import { WindowBase, type WindowBaseProps } from './Window';

export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom';

export interface DrawerProps extends Omit<
  WindowBaseProps,
  | 'dialogMode'
  | 'centered'
  | 'position'
  | 'size'
  | 'defaultSize'
  | 'defaultPosition'
  | 'resizable'
  | 'draggable'
  | 'width'
> {
  placement?: DrawerPlacement;
  width?: number | string;
}

export const Drawer = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  {
    placement = 'right',
    width = 380,
    modal = true,
    closeOnMaskClick = true,
    className,
    children,
    ...props
  },
  ref,
) {
  const sizeStyle: CSSProperties =
    placement === 'left' || placement === 'right'
      ? {
          position: 'fixed',
          top: 0,
          bottom: 0,
          [placement]: 0,
          width,
          height: '100%',
          maxHeight: '100%',
        }
      : {
          position: 'fixed',
          left: 0,
          right: 0,
          [placement]: 0,
          width: '100%',
          height: width,
          maxWidth: '100%',
          maxHeight: '100%',
        };
  return (
    <WindowBase
      {...props}
      ref={ref}
      dialogMode
      maximizable={false}
      minimizable={false}
      draggable={false}
      resizable={false}
      modal={modal}
      closeOnMaskClick={closeOnMaskClick}
      width={width}
      className={cx('mica-drawer', `mica-drawer--${placement}`, className)}
      style={{ ...sizeStyle, ...props.style }}
    >
      {children}
    </WindowBase>
  );
});
