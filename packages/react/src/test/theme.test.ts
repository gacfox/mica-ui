import { describe, expect, it } from 'vitest';
import { builtInThemes, defineTheme, tokensToCssVariables } from '../index';

describe('theme tokens', () => {
  it('provides the same token contract for every built-in theme', () => {
    const expected = Object.keys(builtInThemes['classic-blue'].tokens).sort();
    Object.values(builtInThemes).forEach((theme) => {
      expect(Object.keys(theme.tokens).sort()).toEqual(expected);
    });
  });

  it('extends a built-in theme without mutating it', () => {
    const theme = defineTheme({
      name: 'custom-dark',
      extends: 'ink-black',
      tokens: { dangerColor: 'tomato' },
    });
    expect(theme.tokens.dangerColor).toBe('tomato');
    expect(theme.tokens.surfaceColor).toBe(builtInThemes['ink-black'].tokens.surfaceColor);
    expect(builtInThemes['ink-black'].tokens.dangerColor).not.toBe('tomato');
    expect(tokensToCssVariables(theme.tokens)['--mica-danger-color']).toBe('tomato');
  });
});
