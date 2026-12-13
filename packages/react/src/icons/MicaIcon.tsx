import { useMica } from '../theme/MicaProvider';
import type { MicaIconName, MicaIconProps } from './types';

export interface MicaIconComponentProps extends MicaIconProps {
  name: MicaIconName;
}

export function MicaIcon({ name, ...props }: MicaIconComponentProps) {
  const { icons } = useMica();
  const Icon = icons[name];
  return <Icon {...props} />;
}
