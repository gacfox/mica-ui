import type { ComponentType } from 'react';
import { componentDocs } from '../content/componentDocs';

const componentModules = import.meta.glob<ComponentType>('./*Example.tsx', {
  eager: true,
  import: 'default',
});
const sourceModules = import.meta.glob<string>('./*Example.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const exampleFiles: Record<string, string> = {
  icons: 'IconsExample',
  button: 'ButtonExample',
  'button-group': 'ButtonGroupExample',
  'menu-button': 'MenuButtonExample',
  'split-button': 'SplitButtonExample',
  'file-button': 'FileButtonExample',
  panel: 'PanelExample',
  layout: 'LayoutExample',
  tabs: 'TabsExample',
  accordion: 'AccordionExample',
  draggable: 'DraggableExample',
  droppable: 'DroppableExample',
  resizable: 'ResizableExample',
  menu: 'MenuExample',
  'side-menu': 'SideMenuExample',
  tree: 'TreeExample',
  pagination: 'PaginationExample',
  popover: 'PopoverExample',
  'context-menu': 'ContextMenuExample',
  'loading-overlay': 'LoadingOverlayExample',
  'check-box-group': 'CheckBoxGroupExample',
  'radio-group': 'RadioGroupExample',
  form: 'FormExample',
  'text-box': 'TextBoxExample',
  textarea: 'TextAreaExample',
  'code-block': 'CodeBlockExample',
  'password-box': 'PasswordBoxExample',
  'number-box': 'NumberBoxExample',
  'search-box': 'SearchBoxExample',
  'check-box': 'CheckBoxExample',
  'radio-button': 'RadioButtonExample',
  'switch-button': 'SwitchButtonExample',
  slider: 'SliderExample',
  'combo-box': 'ComboBoxExample',
  'tag-box': 'TagBoxExample',
  'masked-box': 'MaskedBoxExample',
  'combo-tree': 'ComboTreeExample',
  'combo-grid': 'ComboGridExample',
  'combo-tree-grid': 'ComboTreeGridExample',
  rate: 'RateExample',
  timeline: 'TimelineExample',
  swiper: 'SwiperExample',
  drawer: 'DrawerExample',
  'collapse-transition': 'CollapseTransitionExample',
  'connection-line': 'ConnectionLineExample',
  calendar: 'CalendarExample',
  'date-box': 'DateBoxExample',
  'time-spinner': 'TimeSpinnerExample',
  'time-picker': 'TimePickerExample',
  'date-time-spinner': 'DateTimeSpinnerExample',
  'data-grid': 'DataGridExample',
  'property-grid': 'PropertyGridExample',
  'tree-grid': 'TreeGridExample',
  'data-list': 'DataListExample',
  'virtual-scroll': 'VirtualScrollExample',
  'progress-bar': 'ProgressBarExample',
  dialog: 'DialogExample',
  window: 'WindowExample',
  messager: 'MessagerExample',
  toast: 'ToastExample',
  tooltip: 'TooltipExample',
};

export interface ComponentExample {
  Component: ComponentType;
  code: string;
}

export const componentExamples: Record<string, ComponentExample> = Object.fromEntries(
  Object.entries(exampleFiles).map(([slug, fileName]) => {
    const path = `./${fileName}.tsx`;
    const Component = componentModules[path];
    const code = sourceModules[path];
    if (!Component || !code) throw new Error(`无法加载组件示例：${path}`);
    return [slug, { Component, code }];
  }),
);

for (const doc of componentDocs) {
  const example = componentExamples[doc.slug];
  if (!example) throw new Error(`组件 ${doc.slug} 缺少真实示例文件`);
  if (example.code.trim().length === 0) {
    throw new Error(`组件 ${doc.slug} 的示例源码为空`);
  }
}

export function getComponentExample(slug: string): ComponentExample {
  const example = componentExamples[slug];
  if (!example) throw new Error(`未知组件示例：${slug}`);
  return example;
}
