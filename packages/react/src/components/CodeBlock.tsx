import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../internal/utils';
import { useMica } from '../theme/MicaProvider';
import { Button } from './Button';

export interface CodeBlockProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'title' | 'onCopy' | 'onCopyError'
> {
  code: string;
  language?: string;
  title?: ReactNode;
  showCopy?: boolean;
  showLineNumbers?: boolean;
  maxHeight?: number | string;
  wrap?: boolean;
  onCopy?: (code: string) => void;
  onCopyError?: () => void;
}

async function writeClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Permission or browser policy failed; continue with the DOM fallback.
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();
  if (!copied) throw new Error('Clipboard unavailable');
}

export function CodeBlock({
  code,
  language = 'tsx',
  title,
  showCopy = true,
  showLineNumbers = false,
  maxHeight,
  wrap = false,
  onCopy,
  onCopyError,
  className,
  ...props
}: CodeBlockProps) {
  const { locale } = useMica();
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const timer = useRef<number | undefined>(undefined);
  const normalizedCode = code.trim();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await writeClipboard(normalizedCode);
      setStatus('copied');
      onCopy?.(normalizedCode);
    } catch {
      setStatus('error');
      onCopyError?.();
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus('idle'), 1600);
  }

  return (
    <div
      {...props}
      className={cx('mica-code-block', className)}
      data-language={language}
      role={props.role ?? 'region'}
      aria-label={
        props['aria-label'] ?? (typeof title === 'string' ? `${title} code` : 'Code block')
      }
    >
      <div className="mica-code-block__bar">
        <span>{title ?? language}</span>
        {showCopy && (
          <Button size="small" variant="text" onClick={copy}>
            {status === 'copied'
              ? locale.copiedText
              : status === 'error'
                ? locale.copyErrorText
                : locale.copyText}
          </Button>
        )}
      </div>
      <pre
        className={cx('mica-code-block__pre', wrap && 'is-wrapped')}
        style={{ maxHeight } as CSSProperties}
      >
        <code className={`language-${language}`}>
          {showLineNumbers
            ? normalizedCode.split('\n').map((line, index) => (
                <span className="mica-code-block__line" key={`${index}-${line}`}>
                  <span className="mica-code-block__line-number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="mica-code-block__line-text">{line || ' '}</span>
                </span>
              ))
            : normalizedCode}
        </code>
      </pre>
    </div>
  );
}
