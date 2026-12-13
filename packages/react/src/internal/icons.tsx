import { MicaIcon } from '../icons/MicaIcon';
import type { MicaIconName, MicaIconProps } from '../icons/types';

export type IconProps = MicaIconProps;

function providerIcon(name: MicaIconName, displayName: string) {
  function ProviderIcon(props: MicaIconProps) {
    return <MicaIcon {...props} name={name} />;
  }
  ProviderIcon.displayName = displayName;
  return ProviderIcon;
}

export const ChevronDownIcon = providerIcon('chevronDown', 'ChevronDownIcon');
export const ChevronRightIcon = providerIcon('chevronRight', 'ChevronRightIcon');
export const ChevronLeftIcon = providerIcon('chevronLeft', 'ChevronLeftIcon');
export const ChevronUpIcon = providerIcon('chevronUp', 'ChevronUpIcon');
export const CloseIcon = providerIcon('close', 'CloseIcon');
export const SearchIcon = providerIcon('search', 'SearchIcon');
export const PlusIcon = providerIcon('plus', 'PlusIcon');
export const MinusIcon = providerIcon('minus', 'MinusIcon');
export const CheckIcon = providerIcon('check', 'CheckIcon');
export const EyeIcon = providerIcon('eye', 'EyeIcon');
export const EyeOffIcon = providerIcon('eyeOff', 'EyeOffIcon');
export const BookIcon = providerIcon('book', 'BookIcon');
export const FileIcon = providerIcon('file', 'FileIcon');
export const FolderIcon = providerIcon('folder', 'FolderIcon');
export const FolderOpenIcon = providerIcon('folderOpen', 'FolderOpenIcon');
export const StarIcon = providerIcon('star', 'StarIcon');
export const RefreshIcon = providerIcon('refresh', 'RefreshIcon');
export const LoadingIcon = providerIcon('loading', 'LoadingIcon');
export const MoreIcon = providerIcon('more', 'MoreIcon');
export const CalendarIcon = providerIcon('calendar', 'CalendarIcon');
export const ClockIcon = providerIcon('clock', 'ClockIcon');
export const MenuIcon = providerIcon('menu', 'MenuIcon');
export const SettingsIcon = providerIcon('settings', 'SettingsIcon');
export const EditIcon = providerIcon('edit', 'EditIcon');
export const TrashIcon = providerIcon('trash', 'TrashIcon');
export const SaveIcon = providerIcon('save', 'SaveIcon');
export const UploadIcon = providerIcon('upload', 'UploadIcon');
export const DownloadIcon = providerIcon('download', 'DownloadIcon');
export const InfoIcon = providerIcon('info', 'InfoIcon');
export const SuccessIcon = providerIcon('success', 'SuccessIcon');
export const WarningIcon = providerIcon('warning', 'WarningIcon');
export const ErrorIcon = providerIcon('error', 'ErrorIcon');
export const HomeIcon = providerIcon('home', 'HomeIcon');
export const UserIcon = providerIcon('user', 'UserIcon');
export const MinimizeIcon = providerIcon('minimize', 'MinimizeIcon');
export const MaximizeIcon = providerIcon('maximize', 'MaximizeIcon');
export const RestoreIcon = providerIcon('restore', 'RestoreIcon');
