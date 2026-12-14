import { forwardRef, useContext } from 'react';
import { FieldBindingContext } from './Form';
import { TextBox, type TextBoxProps } from './TextBox';
import { useControllableState } from '../internal/utils';

export type MaskRule = RegExp | ((char: string) => boolean);

export interface MaskedBoxProps extends Omit<TextBoxProps, 'onChange'> {
  mask: string;
  onChange?: (value: string, rawValue: string) => void;
  tokenRules?: Record<string, MaskRule>;
  onComplete?: (value: string, rawValue: string) => void;
}

function matchesRule(rule: MaskRule | undefined, char: string): boolean {
  if (!rule) return false;
  if (typeof rule === 'function') return rule(char);
  rule.lastIndex = 0;
  return rule.test(char);
}

function applyMask(input: string, mask: string, tokenRules: Record<string, MaskRule> = {}): string {
  const chars = input.replace(/[^a-zA-Z0-9]/g, '').split('');
  let output = '';
  for (const token of mask) {
    const char = chars[0];
    const custom = tokenRules[token];
    const isField = custom != null || token === '0' || token === 'A' || token === '*';
    if (isField) {
      if (!char) break;
      const valid = custom
        ? matchesRule(custom, char)
        : token === '0'
          ? /[0-9]/.test(char)
          : token === 'A'
            ? /[a-zA-Z]/.test(char)
            : /[a-zA-Z0-9]/.test(char);
      if (!valid) break;
      output += char;
      chars.shift();
    } else {
      output += token;
      if (!chars.length) break;
    }
  }
  return output;
}

export const MaskedBox = forwardRef<HTMLInputElement, MaskedBoxProps>(function MaskedBox(
  { mask, onChange, tokenRules = {}, onComplete, value, defaultValue = '', ...props },
  ref,
) {
  const field = useContext(FieldBindingContext);
  const external = value !== undefined ? value : (field ? String(field.value ?? '') : undefined);
  const [current, setCurrent] = useControllableState({ value: external, defaultValue });
  return (
    <TextBox
      {...props}
      ref={ref}
      bindToForm={false}
      value={current}
      onChange={(input) => {
        const next = applyMask(input, mask, tokenRules);
        setCurrent(next);
        const raw = next.replace(/[^a-zA-Z0-9]/g, '');
        onChange?.(next, raw);
        field?.setValue(next);
        const expectedLength = [...mask].filter(
          (token) => tokenRules[token] != null || ['0', 'A', '*'].includes(token),
        ).length;
        if (next.length >= mask.length && raw.length >= expectedLength) onComplete?.(next, raw);
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        field?.blur();
      }}
    />
  );
});
