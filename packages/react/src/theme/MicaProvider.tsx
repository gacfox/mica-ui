import { createContext, forwardRef, useCallback, useContext, useMemo } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useControllableState } from '../internal/utils';
import { zhCN, type MicaLocale } from './locale';
import { defaultIcons } from '../icons/defaultIcons';
import type { MicaIconSet } from '../icons/types';
import {
  classicBlue,
  resolveTheme,
  tokensToCssVariables,
  type BuiltInThemeName,
  type MicaTheme,
} from './tokens';

export type ThemeInput = BuiltInThemeName | MicaTheme;
export type ComponentSize = 'small' | 'middle' | 'large';

interface MicaContextValue {
  theme: MicaTheme;
  setTheme: (theme: ThemeInput) => void;
  locale: MicaLocale;
  size: ComponentSize;
  icons: MicaIconSet;
}

const MicaContext = createContext<MicaContextValue>({
  theme: classicBlue,
  setTheme: () => undefined,
  locale: zhCN,
  size: 'middle',
  icons: defaultIcons,
});

export interface MicaProviderProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  theme?: ThemeInput;
  defaultTheme?: ThemeInput;
  onThemeChange?: (theme: MicaTheme) => void;
  locale?: MicaLocale;
  size?: ComponentSize;
  icons?: Partial<MicaIconSet>;
}

export const MicaProvider = forwardRef<HTMLDivElement, MicaProviderProps>(function MicaProvider(
  {
    children,
    theme,
    defaultTheme = 'classic-blue',
    onThemeChange,
    locale = zhCN,
    size = 'middle',
    icons: iconOverrides,
    className,
    style,
    ...props
  },
  ref,
) {
  const parent = useContext(MicaContext);
  const resolvedIcons = useMemo(
    () => ({ ...parent.icons, ...iconOverrides }),
    [parent.icons, iconOverrides],
  );
  const [currentTheme, setCurrentTheme] = useControllableState<MicaTheme>({
    value: theme === undefined ? undefined : resolveTheme(theme),
    defaultValue: resolveTheme(defaultTheme),
    onChange: onThemeChange,
  });
  const setTheme = useCallback(
    (nextTheme: ThemeInput) => {
      setCurrentTheme(resolveTheme(nextTheme));
    },
    [setCurrentTheme],
  );
  const context = useMemo(
    () => ({ theme: currentTheme, setTheme, locale, size, icons: resolvedIcons }),
    [currentTheme, setTheme, locale, size, resolvedIcons],
  );
  const themeStyle = tokensToCssVariables(currentTheme.tokens) as CSSProperties;

  return (
    <MicaContext.Provider value={context}>
      <div
        {...props}
        ref={ref}
        className={['mica-provider', className].filter(Boolean).join(' ')}
        data-mica-theme={currentTheme.name}
        data-mica-size={size}
        style={{ ...themeStyle, ...style }}
      >
        {children}
      </div>
    </MicaContext.Provider>
  );
});

export function useMica(): MicaContextValue {
  return useContext(MicaContext);
}

export function useTheme(): Pick<MicaContextValue, 'theme' | 'setTheme'> {
  const { theme, setTheme } = useMica();
  return { theme, setTheme };
}

export interface MicaPortalProps {
  children?: ReactNode;
  container?: Element | DocumentFragment;
}

export function MicaPortal({ children, container }: MicaPortalProps) {
  const { theme, size } = useMica();
  if (typeof document === 'undefined') return null;
  const style = tokensToCssVariables(theme.tokens) as CSSProperties;
  return createPortal(
    <div
      className="mica-provider mica-portal"
      data-mica-theme={theme.name}
      data-mica-size={size}
      style={style}
    >
      {children}
    </div>,
    container ?? document.body,
  );
}
