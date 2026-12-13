import { useRef, useState } from 'react';
import { Button, type NativeButtonProps } from './Button';
import { cx } from '../internal/utils';

export interface FileButtonProps extends Omit<NativeButtonProps, 'onChange' | 'value'> {
  accept?: string;
  multiple?: boolean;
  onChange?: (files: File[]) => void;
  resetOnChange?: boolean;
  showFileName?: boolean;
  fileNameSeparator?: string;
  formatFileName?: (files: File[]) => string;
}

export function FileButton({
  accept,
  multiple = false,
  onChange,
  resetOnChange = true,
  showFileName = false,
  fileNameSeparator = ', ',
  formatFileName,
  disabled,
  className,
  children,
  ...props
}: FileButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [fileLabel, setFileLabel] = useState('');
  return (
    <span className={cx('mica-file-button', className)}>
      <input
        ref={inputRef}
        className="mica-file-input"
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          setFileLabel(
            formatFileName
              ? formatFileName(files)
              : files.map((file) => file.name).join(fileNameSeparator),
          );
          onChange?.(files);
          if (resetOnChange) event.target.value = '';
        }}
      />
      <Button {...props} disabled={disabled} onClick={() => inputRef.current?.click()}>
        {children}
      </Button>
      {showFileName && fileLabel && <span className="mica-file-button__name">{fileLabel}</span>}
    </span>
  );
}
