import type { ComponentType, SVGProps } from 'react';

export interface MicaIconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
}

export type MicaIconComponent = ComponentType<MicaIconProps>;

export interface MicaIconSet {
  close: MicaIconComponent;
  chevronDown: MicaIconComponent;
  chevronLeft: MicaIconComponent;
  chevronRight: MicaIconComponent;
  chevronUp: MicaIconComponent;
  search: MicaIconComponent;
  plus: MicaIconComponent;
  minus: MicaIconComponent;
  check: MicaIconComponent;
  eye: MicaIconComponent;
  eyeOff: MicaIconComponent;
  book: MicaIconComponent;
  file: MicaIconComponent;
  folder: MicaIconComponent;
  folderOpen: MicaIconComponent;
  star: MicaIconComponent;
  refresh: MicaIconComponent;
  loading: MicaIconComponent;
  more: MicaIconComponent;
  calendar: MicaIconComponent;
  clock: MicaIconComponent;
  menu: MicaIconComponent;
  settings: MicaIconComponent;
  edit: MicaIconComponent;
  trash: MicaIconComponent;
  save: MicaIconComponent;
  upload: MicaIconComponent;
  download: MicaIconComponent;
  info: MicaIconComponent;
  success: MicaIconComponent;
  warning: MicaIconComponent;
  error: MicaIconComponent;
  home: MicaIconComponent;
  user: MicaIconComponent;
  minimize: MicaIconComponent;
  maximize: MicaIconComponent;
  restore: MicaIconComponent;
}

export type MicaIconName = keyof MicaIconSet;
