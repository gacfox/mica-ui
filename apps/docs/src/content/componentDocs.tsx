import type { ComponentDoc } from './docs/helpers';
import { commonDocs } from './docs/common';
import { layoutDocs } from './docs/layout';
import { navigationDocs } from './docs/navigation';
import { inputDocs } from './docs/input';
import { displayDocs } from './docs/display';
import { feedbackDocs } from './docs/feedback';

export type { ApiSection, ApiSectionKind, ComponentCategory, ComponentDoc } from './docs/helpers';

export const componentDocs: ComponentDoc[] = [
  ...commonDocs,
  ...layoutDocs,
  ...navigationDocs,
  ...inputDocs,
  ...displayDocs,
  ...feedbackDocs,
];

export function getComponentDoc(slug: string): ComponentDoc | undefined {
  return componentDocs.find((item) => item.slug === slug);
}
