import type { ApiProp } from '../../docs-ui';

export type ComponentCategory = '通用' | '布局' | '导航' | '数据录入' | '数据展示' | '反馈';
export type ApiSectionKind = 'props' | 'methods' | 'types';
export interface ApiSection {
  title: string;
  description?: string;
  kind?: ApiSectionKind;
  inherits?: string[];
  native?: string[];
  props: ApiProp[];
  source?: {
    file: string;
    interfaces: string[];
  };
}
export interface ComponentDoc {
  slug: string;
  title: string;
  category: ComponentCategory;
  description: string;
  api: ApiSection[];
}

export const p = (
  name: string,
  type: string,
  description: string,
  defaultValue?: string,
): ApiProp => ({
  name,
  type,
  description,
  defaultValue,
});
const classNameProp = p('className', 'string', '自定义根元素 CSS 类');
export function doc(
  slug: string,
  title: string,
  category: ComponentCategory,
  description: string,
  props: ApiProp[],
): ComponentDoc {
  return {
    slug,
    title,
    category,
    description,
    api: [{ title: 'API', props: [...props, classNameProp] }],
  };
}

export function docApi(
  slug: string,
  title: string,
  category: ComponentCategory,
  description: string,
  api: ApiSection[],
): ComponentDoc {
  return {
    slug,
    title,
    category,
    description,
    api: api.map((section, index) =>
      index === 0 ? { ...section, props: [...section.props, classNameProp] } : section,
    ),
  };
}
