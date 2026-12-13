import type { ReactNode } from 'react';
import { cx } from '../internal/utils';
import type { MicaIconProps } from './types';

export interface BuiltInIconProps extends MicaIconProps {
  title?: string;
}

export function createIcon(displayName: string, children: ReactNode) {
  function Icon({ size = 16, className, title, ...props }: BuiltInIconProps) {
    const accessible = Boolean(title || props['aria-label'] || props['aria-labelledby']);
    return (
      <svg
        viewBox="0 0 16 16"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cx('mica-icon', className)}
        role={accessible ? 'img' : undefined}
        aria-hidden={accessible ? undefined : true}
        focusable="false"
        {...props}
      >
        {title && <title>{title}</title>}
        {children}
      </svg>
    );
  }
  Icon.displayName = displayName;
  return Icon;
}

export const ChevronDownIcon = createIcon('ChevronDownIcon', <path d="m4 6 4 4 4-4" />);
export const ChevronRightIcon = createIcon('ChevronRightIcon', <path d="m6 3 5 5-5 5" />);
export const ChevronLeftIcon = createIcon('ChevronLeftIcon', <path d="m10 3-5 5 5 5" />);
export const ChevronUpIcon = createIcon('ChevronUpIcon', <path d="m4 10 4-4 4 4" />);
export const CloseIcon = createIcon('CloseIcon', <path d="m4 4 8 8M12 4l-8 8" />);
export const SearchIcon = createIcon(
  'SearchIcon',
  <>
    <circle cx="7" cy="7" r="4.5" />
    <path d="m10.5 10.5 3 3" />
  </>,
);
export const PlusIcon = createIcon('PlusIcon', <path d="M8 3v10M3 8h10" />);
export const MinusIcon = createIcon('MinusIcon', <path d="M3 8h10" />);
export const CheckIcon = createIcon('CheckIcon', <path d="m3 8 3.2 3.2L13 4.5" />);
export const EyeIcon = createIcon(
  'EyeIcon',
  <>
    <path d="M1.5 8s2.3-4 6.5-4 6.5 4 6.5 4-2.3 4-6.5 4-6.5-4-6.5-4Z" />
    <circle cx="8" cy="8" r="1.8" />
  </>,
);
export const EyeOffIcon = createIcon(
  'EyeOffIcon',
  <path d="m2 2 12 12M6.2 4.3A7 7 0 0 1 8 4c4.2 0 6.5 4 6.5 4a12 12 0 0 1-2.2 2.4M9.8 11.7A7 7 0 0 1 8 12c-4.2 0-6.5-4-6.5-4a12 12 0 0 1 2.2-2.4" />,
);
export const BookIcon = createIcon(
  'BookIcon',
  <>
    <path d="M3 2.5h7.5A1.5 1.5 0 0 1 12 4v9.5H4a2 2 0 0 1-2-2v-8a1 1 0 0 1 1-1Z" />
    <path d="M4 10.5h8M5 5.5h4" />
  </>,
);
export const FileIcon = createIcon(
  'FileIcon',
  <>
    <path d="M4 1.5h5l3 3v10H4v-13Z" />
    <path d="M9 1.5v3h3M6 8h4M6 11h4" />
  </>,
);
export const FolderIcon = createIcon('FolderIcon', <path d="M1.5 4.5v8h13v-7H8L6.5 3.5h-5v1Z" />);
export const FolderOpenIcon = createIcon(
  'FolderOpenIcon',
  <path d="M1.5 4.5v8h13v-7H8L6.5 3.5h-5v1ZM1.5 6.5h13" />,
);
export const StarIcon = createIcon(
  'StarIcon',
  <path d="m8 1.8 1.9 3.8 4.2.6-3 3 .7 4.2L8 11.4l-3.8 2 .7-4.2-3-3 4.2-.6L8 1.8Z" />,
);
export const RefreshIcon = createIcon(
  'RefreshIcon',
  <path d="M13 5V1.8L11.5 3.3A6 6 0 1 0 14 8" />,
);
export const LoadingIcon = createIcon('LoadingIcon', <path d="M8 1.5a6.5 6.5 0 1 1-6.5 6.5" />);
export const MoreIcon = createIcon(
  'MoreIcon',
  <path d="M3 8h.01M8 8h.01M13 8h.01" strokeWidth="2.5" />,
);
export const CalendarIcon = createIcon(
  'CalendarIcon',
  <>
    <rect x="2" y="3" width="12" height="11" rx="1" />
    <path d="M5 1.5v3M11 1.5v3M2 6.5h12M5 9h2M9 9h2M5 11.5h2" />
  </>,
);
export const ClockIcon = createIcon(
  'ClockIcon',
  <>
    <circle cx="8" cy="8" r="6.5" />
    <path d="M8 4v4l2.8 1.8" />
  </>,
);
export const MenuIcon = createIcon('MenuIcon', <path d="M2 4h12M2 8h12M2 12h12" />);
export const SettingsIcon = createIcon(
  'SettingsIcon',
  <>
    <circle cx="8" cy="8" r="2" />
    <path d="M6.7 2.3 7.5 1h1l.8 1.3 1.2.7 1.5-.2.5.9-.4 1.4.8 1.1 1.1.4v1l-1.1.4-.8 1.1.4 1.4-.5.9-1.5-.2-1.2.7L8.5 15h-1l-.8-1.3-1.2-.7-1.5.2-.5-.9.4-1.4-.8-1.1-1.1-.4v-1l1.1-.4.8-1.1-.4-1.4.5-.9 1.5.2 1.2-.7Z" />
  </>,
);
export const EditIcon = createIcon(
  'EditIcon',
  <>
    <path d="m10 2.5 3.5 3.5-8 8H2v-3.5l8-8Z" />
    <path d="m8.5 4 3.5 3.5" />
  </>,
);
export const TrashIcon = createIcon(
  'TrashIcon',
  <>
    <path d="M2.5 4h11M6 4V2h4v2M3.5 4l.7 10h7.6l.7-10M6.5 6.5v5M9.5 6.5v5" />
  </>,
);
export const SaveIcon = createIcon(
  'SaveIcon',
  <>
    <path d="M2.5 2.5h9l2 2v9h-11v-11Z" />
    <path d="M5 2.5v4h6v-4M5 13.5v-4h6v4" />
  </>,
);
export const UploadIcon = createIcon(
  'UploadIcon',
  <path d="M8 10.5v-9M4.5 5 8 1.5 11.5 5M2.5 10v4h11v-4" />,
);
export const DownloadIcon = createIcon(
  'DownloadIcon',
  <path d="M8 1.5v9M4.5 7 8 10.5 11.5 7M2.5 10v4h11v-4" />,
);
export const InfoIcon = createIcon(
  'InfoIcon',
  <>
    <circle cx="8" cy="8" r="6.5" />
    <path d="M8 7v4M8 4.5h.01" strokeWidth="2" />
  </>,
);
export const SuccessIcon = createIcon(
  'SuccessIcon',
  <>
    <circle cx="8" cy="8" r="6.5" />
    <path d="m4.5 8 2.2 2.2 4.8-4.8" />
  </>,
);
export const WarningIcon = createIcon(
  'WarningIcon',
  <>
    <path d="m8 1.5 6.5 12h-13L8 1.5Z" />
    <path d="M8 5.5v3.5M8 11.5h.01" strokeWidth="1.8" />
  </>,
);
export const ErrorIcon = createIcon(
  'ErrorIcon',
  <>
    <circle cx="8" cy="8" r="6.5" />
    <path d="m5 5 6 6M11 5l-6 6" />
  </>,
);
export const HomeIcon = createIcon(
  'HomeIcon',
  <>
    <path d="m1.5 7.5 6.5-6 6.5 6M3.5 6.5v8h9v-8M6.5 14.5v-5h3v5" />
  </>,
);
export const MinimizeIcon = createIcon('MinimizeIcon', <path d="M3 12h10" />);
export const MaximizeIcon = createIcon(
  'MaximizeIcon',
  <rect x="3" y="3" width="10" height="10" rx="1" />,
);
export const RestoreIcon = createIcon(
  'RestoreIcon',
  <>
    <path d="M5 5V3h8v8h-2" />
    <rect x="3" y="5" width="8" height="8" rx="1" />
  </>,
);
export const UserIcon = createIcon(
  'UserIcon',
  <>
    <circle cx="8" cy="4.5" r="3" />
    <path d="M2 14.5c.5-4 2.5-6 6-6s5.5 2 6 6" />
  </>,
);
