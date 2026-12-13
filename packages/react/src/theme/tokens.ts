export interface MicaThemeTokens {
  fontFamily: string;
  fontSize: string;
  lineHeight: string;
  controlHeight: string;
  controlHeightSmall: string;
  controlHeightLarge: string;
  borderRadius: string;
  borderColor: string;
  borderStrongColor: string;
  textColor: string;
  textSecondaryColor: string;
  textMutedColor: string;
  headingColor: string;
  primaryColor: string;
  primaryHoverColor: string;
  primaryActiveColor: string;
  onPrimaryColor: string;
  surfaceColor: string;
  surfaceAltColor: string;
  surfaceRaisedColor: string;
  headerBackground: string;
  headerTextColor: string;
  titleTextColor: string;
  inputBackground: string;
  disabledBackground: string;
  disabledTextColor: string;
  hoverBackground: string;
  activeBackground: string;
  selectedBackground: string;
  selectedTextColor: string;
  focusRingColor: string;
  dangerColor: string;
  successColor: string;
  warningColor: string;
  linkColor: string;
  gridLineColor: string;
  shadow: string;
  popupShadow: string;
  maskBackground: string;
  titleGradient: string;
  buttonGradient: string;
  buttonHoverGradient: string;
  tabGradient: string;
}

export interface MicaTheme {
  name: string;
  tokens: MicaThemeTokens;
}

export type BuiltInThemeName = 'classic-blue' | 'slate-gray' | 'ink-black';

const shared = {
  fontFamily: 'Tahoma, "Segoe UI", "Microsoft YaHei", Arial, sans-serif',
  fontSize: '13px',
  lineHeight: '20px',
  controlHeight: '28px',
  controlHeightSmall: '24px',
  controlHeightLarge: '34px',
  borderRadius: '3px',
} satisfies Partial<MicaThemeTokens>;

export const classicBlue: MicaTheme = {
  name: 'classic-blue',
  tokens: {
    ...shared,
    borderColor: '#95b8d3',
    borderStrongColor: '#6d99ba',
    textColor: '#23343f',
    textSecondaryColor: '#4e6371',
    textMutedColor: '#7d909c',
    headingColor: '#173c56',
    primaryColor: '#3986bd',
    primaryHoverColor: '#4b98cb',
    primaryActiveColor: '#246a9e',
    onPrimaryColor: '#ffffff',
    surfaceColor: '#ffffff',
    surfaceAltColor: '#f1f7fb',
    surfaceRaisedColor: '#f8fcff',
    headerBackground: 'linear-gradient(#edf7ff, #d2e6f5)',
    headerTextColor: '#173c56',
    titleTextColor: '#ffffff',
    inputBackground: '#ffffff',
    disabledBackground: '#edf1f3',
    disabledTextColor: '#99a4aa',
    hoverBackground: '#e4f1fa',
    activeBackground: '#d0e5f4',
    selectedBackground: '#cce4f4',
    selectedTextColor: '#173c56',
    focusRingColor: '#57a4d6',
    dangerColor: '#c74747',
    successColor: '#3c8c61',
    warningColor: '#b58120',
    linkColor: '#1675aa',
    gridLineColor: '#c5d8e5',
    shadow: '0 1px 2px rgb(32 74 105 / 12%)',
    popupShadow: '0 4px 14px rgb(20 47 67 / 24%)',
    maskBackground: 'rgb(17 34 45 / 35%)',
    titleGradient: 'linear-gradient(#5a9bc9, #3479ac)',
    buttonGradient: 'linear-gradient(#ffffff, #e1edf5)',
    buttonHoverGradient: 'linear-gradient(#ffffff, #d4e9f7)',
    tabGradient: 'linear-gradient(#ffffff, #e6f1f8)',
  },
};

export const slateGray: MicaTheme = {
  name: 'slate-gray',
  tokens: {
    ...shared,
    borderColor: '#9fadb2',
    borderStrongColor: '#7d8c92',
    textColor: '#2b373b',
    textSecondaryColor: '#536267',
    textMutedColor: '#7c888c',
    headingColor: '#2f4248',
    primaryColor: '#647c87',
    primaryHoverColor: '#78909b',
    primaryActiveColor: '#4d646e',
    onPrimaryColor: '#ffffff',
    surfaceColor: '#ffffff',
    surfaceAltColor: '#f2f5f5',
    surfaceRaisedColor: '#fafcfc',
    headerBackground: 'linear-gradient(#f5f8f8, #dce4e5)',
    headerTextColor: '#2f4248',
    titleTextColor: '#ffffff',
    inputBackground: '#ffffff',
    disabledBackground: '#eceff0',
    disabledTextColor: '#9ba4a7',
    hoverBackground: '#e9eff0',
    activeBackground: '#d8e2e4',
    selectedBackground: '#d6e1e4',
    selectedTextColor: '#293d44',
    focusRingColor: '#718d98',
    dangerColor: '#b74c4c',
    successColor: '#4c8264',
    warningColor: '#a37a2b',
    linkColor: '#426f80',
    gridLineColor: '#c8d2d5',
    shadow: '0 1px 2px rgb(44 61 67 / 12%)',
    popupShadow: '0 4px 14px rgb(32 43 47 / 24%)',
    maskBackground: 'rgb(24 32 35 / 38%)',
    titleGradient: 'linear-gradient(#81969f, #617780)',
    buttonGradient: 'linear-gradient(#ffffff, #e2e8e9)',
    buttonHoverGradient: 'linear-gradient(#ffffff, #d7e2e4)',
    tabGradient: 'linear-gradient(#ffffff, #e6ebec)',
  },
};

export const inkBlack: MicaTheme = {
  name: 'ink-black',
  tokens: {
    ...shared,
    borderColor: '#405663',
    borderStrongColor: '#59717e',
    textColor: '#d1dce1',
    textSecondaryColor: '#a5b4bc',
    textMutedColor: '#71838d',
    headingColor: '#e0e8ec',
    primaryColor: '#3f7191',
    primaryHoverColor: '#4e84a7',
    primaryActiveColor: '#315e79',
    onPrimaryColor: '#ffffff',
    surfaceColor: '#1d2c35',
    surfaceAltColor: '#233640',
    surfaceRaisedColor: '#293d48',
    headerBackground: 'linear-gradient(#2b404c, #22343e)',
    headerTextColor: '#e0e8ec',
    titleTextColor: '#e0e8ec',
    inputBackground: '#17252d',
    disabledBackground: '#26343b',
    disabledTextColor: '#667780',
    hoverBackground: '#2b424f',
    activeBackground: '#34505f',
    selectedBackground: '#315165',
    selectedTextColor: '#e4f0f6',
    focusRingColor: '#6a9ab7',
    dangerColor: '#e07b7b',
    successColor: '#76b492',
    warningColor: '#d2ad62',
    linkColor: '#79b6d8',
    gridLineColor: '#3c525e',
    shadow: '0 1px 2px rgb(0 0 0 / 24%)',
    popupShadow: '0 5px 18px rgb(0 0 0 / 45%)',
    maskBackground: 'rgb(4 10 14 / 62%)',
    titleGradient: 'linear-gradient(#304854, #243842)',
    buttonGradient: 'linear-gradient(#304651, #243842)',
    buttonHoverGradient: 'linear-gradient(#3a5462, #2b434f)',
    tabGradient: 'linear-gradient(#2d424e, #233640)',
  },
};

export const builtInThemes: Record<BuiltInThemeName, MicaTheme> = {
  'classic-blue': classicBlue,
  'slate-gray': slateGray,
  'ink-black': inkBlack,
};

export interface DefineThemeOptions {
  name: string;
  extends?: BuiltInThemeName | MicaTheme;
  tokens: Partial<MicaThemeTokens>;
}

export function defineTheme({
  name,
  extends: base = 'classic-blue',
  tokens,
}: DefineThemeOptions): MicaTheme {
  const baseTheme = typeof base === 'string' ? builtInThemes[base] : base;
  return { name, tokens: { ...baseTheme.tokens, ...tokens } };
}

export function resolveTheme(theme: BuiltInThemeName | MicaTheme): MicaTheme {
  return typeof theme === 'string' ? builtInThemes[theme] : theme;
}

export function tokensToCssVariables(tokens: MicaThemeTokens): Record<string, string> {
  return Object.fromEntries(
    Object.entries(tokens).map(([key, value]) => [
      `--mica-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`,
      value,
    ]),
  );
}
