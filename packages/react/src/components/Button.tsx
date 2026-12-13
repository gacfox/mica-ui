import { forwardRef } from 'react';
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  MouseEventHandler,
  ReactNode,
} from 'react';
import { LoadingIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { useMica, type ComponentSize } from '../theme/MicaProvider';

export interface ButtonSharedProps {
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  toggle?: boolean;
  variant?: 'default' | 'primary' | 'text' | 'danger';
  size?: ComponentSize;
  block?: boolean;
}

export interface NativeButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonSharedProps {
  href?: never;
}

export interface AnchorButtonProps
  extends AnchorHTMLAttributes<HTMLAnchorElement>, ButtonSharedProps {
  href: string;
}

export type ButtonProps = NativeButtonProps | AnchorButtonProps;

export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  function Button(
    {
      className,
      children,
      icon,
      iconPosition = 'left',
      loading = false,
      selected,
      defaultSelected = false,
      onSelectedChange,
      toggle = false,
      variant = 'default',
      size,
      block = false,
      disabled,
      type = 'button',
      onClick,
      ...props
    },
    ref,
  ) {
    const mica = useMica();
    const [isSelected, setSelected] = useControllableState({
      value: selected,
      defaultValue: defaultSelected,
      onChange: onSelectedChange,
    });
    const isDisabled = disabled || loading;
    const handleClick: MouseEventHandler<HTMLElement> = (event) => {
      if (isDisabled) {
        event.preventDefault();
        return;
      }
      (onClick as MouseEventHandler<HTMLElement> | undefined)?.(event);
      if (!event.defaultPrevented && toggle) setSelected(!isSelected);
    };
    const shared = {
      className: cx(
        'mica-button',
        `mica-button--${variant}`,
        `mica-button--${size ?? mica.size}`,
        iconPosition === 'right' && 'mica-button--icon-right',
        isSelected && 'is-selected',
        isDisabled && 'is-disabled',
        block && 'mica-button--block',
        className,
      ),
      'aria-pressed': toggle ? isSelected : undefined,
      'aria-busy': loading || undefined,
      'aria-disabled': isDisabled || undefined,
      onClick: handleClick,
      children: (
        <>
          {loading ? <LoadingIcon className="mica-spin" /> : icon}
          {children != null && <span className="mica-button__label">{children}</span>}
        </>
      ),
    };
    const setRef = (node: HTMLButtonElement | HTMLAnchorElement | null) => {
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    if (props.href !== undefined) {
      const { href, target, rel, tabIndex, ...anchorProps } = props;
      return (
        <a
          {...anchorProps}
          {...shared}
          ref={setRef}
          href={href}
          target={target}
          rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}
          tabIndex={isDisabled ? -1 : tabIndex}
        />
      );
    }

    const { tabIndex: _tabIndex, ...buttonProps } = props;
    return (
      <button
        {...buttonProps}
        {...shared}
        ref={setRef}
        type={type as 'button' | 'reset' | 'submit' | undefined}
        disabled={isDisabled}
      />
    );
  },
);
