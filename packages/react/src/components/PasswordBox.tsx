import { forwardRef, useState } from 'react';
import { EyeIcon, EyeOffIcon } from '../internal/icons';
import { useMica } from '../theme/MicaProvider';
import { TextBox, type TextBoxProps } from './TextBox';

export interface PasswordBoxProps extends Omit<TextBoxProps, 'type'> {
  revealable?: boolean;
}

export const PasswordBox = forwardRef<HTMLInputElement, PasswordBoxProps>(function PasswordBox(
  { revealable = true, addonAfter, disabled, ...props },
  ref,
) {
  const [visible, setVisible] = useState(false);
  const { locale } = useMica();
  return (
    <TextBox
      {...props}
      ref={ref}
      disabled={disabled}
      type={visible ? 'text' : 'password'}
      autoComplete={props.autoComplete ?? 'current-password'}
      addonAfter={
        <>
          {revealable && (
            <button
              type="button"
              className="mica-input__action"
              aria-label={visible ? locale.hidePasswordText : locale.showPasswordText}
              disabled={disabled}
              onClick={() => setVisible((value) => !value)}
            >
              {visible ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          )}
          {addonAfter}
        </>
      }
    />
  );
});
