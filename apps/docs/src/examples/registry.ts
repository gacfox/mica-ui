import type { ComponentType } from 'react';
import { componentDocs } from '../content/componentDocs';

// Main examples (one per component)
const componentModules = import.meta.glob<ComponentType>('./*Example.tsx', {
  eager: true,
  import: 'default',
});
const sourceModules = import.meta.glob<string>('./*Example.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
});

// Sub examples for components that need multiple demo blocks
// Pattern: ButtonBasicExample, ButtonIconExample etc.
const subModules = import.meta.glob<ComponentType>('./*/*Example.tsx', {
  eager: true,
  import: 'default',
});
const subSourceModules = import.meta.glob<string>('./*/*Example.tsx', {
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
  'window-taskbar': 'WindowTaskbarExample',
  messager: 'MessagerExample',
  toast: 'ToastExample',
  tooltip: 'TooltipExample',
};

export interface ComponentExample {
  Component: ComponentType;
  code: string;
}

export interface SubExample {
  title: string;
  Component: ComponentType;
  code: string;
}

const subExampleTitles: Record<string, string> = {
  './button/VariantsExample.tsx': '视觉类型与尺寸',
  './button/IconExample.tsx': '图标、加载与危险操作',
  './button/ToggleExample.tsx': '切换、禁用与通栏',
  './data-grid/SelectionExample.tsx': '行选择与勾选',
  './data-grid/EditingExample.tsx': '单元格与行编辑',
  './data-grid/RemoteExample.tsx': '远程数据、排序与分页',
  './data-grid/AdvancedExample.tsx': '分组、固定列与虚拟滚动',
  './form/ValidationExample.tsx': '校验规则与提交失败',
  './form/DynamicExample.tsx': '动态字段与字段数组',
  './form/AdvancedExample.tsx': '外部 FormStore 与数据加载',
  './text-box/VariantsExample.tsx': '图标、前后缀与尺寸',
  './text-box/StatesExample.tsx': '受控、错误与禁用状态',
  './combo-box/MultipleExample.tsx': '多选与标签摘要',
  './combo-box/RemoteExample.tsx': '远程搜索与自定义渲染',
  './tabs/PositionExample.tsx': '页签位置与新增',
  './tree/LazyExample.tsx': '懒加载与勾选控制',
  './slider/VerticalExample.tsx': '纵向、刻度与禁用',
  './number-box/FormatExample.tsx': '格式化、解析与只读',
  './dialog/FormExample.tsx': '表单对话框与遮罩关闭',
  './drawer/PlacementExample.tsx': '四个方向与非模态',
  './menu/ItemsExample.tsx': '图标、快捷键与点击事件',
  './popover/PlacementExample.tsx': '定位方向与坐标浮层',
  './tooltip/PlacementExample.tsx': '方向与受控显隐',
  './pagination/LayoutExample.tsx': '布局组合与每页条数',
  './tree-grid/CheckedExample.tsx': '受控勾选与排序',
  './date-box/FormatExample.tsx': '自定义格式与范围限制',
  './time-picker/Hour12Example.tsx': '12 小时制与秒',
  './virtual-scroll/OverscanExample.tsx': '不同 overscan 对比',
  './property-grid/EditorExample.tsx': '分组与自定义编辑器',
};

export const componentExamples: Record<string, ComponentExample> = Object.fromEntries(
  Object.entries(exampleFiles).map(([slug, fileName]) => {
    const path = `./${fileName}.tsx`;
    const Component = componentModules[path];
    const code = sourceModules[path];
    if (!Component || !code) throw new Error(`无法加载组件示例：${path}`);
    return [slug, { Component, code }];
  }),
);

// Sub-examples registry: maps slug -> array of sub-examples
// Sub-examples are stored in subdirectories: ./<slug>/<Name>Example.tsx
function getSubExamples(slug: string): SubExample[] | undefined {
  const prefix = `./${slug}/`;
  const entries = Object.entries(subModules).filter(([path]) => path.startsWith(prefix));
  if (entries.length === 0) return undefined;
  const order = Object.keys(subExampleTitles);
  return entries
    .map(([path, Component]) => {
      // Extract title from path: ./<slug>/BasicExample.tsx -> "Basic"
      const fileName = path.replace(prefix, '').replace('Example.tsx', '');
      const code = subSourceModules[path];
      return {
        path,
        title: subExampleTitles[path] ?? fileName,
        Component: Component as ComponentType,
        code: code ?? '',
      };
    })
    .sort((left, right) => {
      const leftIndex = order.indexOf(left.path);
      const rightIndex = order.indexOf(right.path);
      return (
        (leftIndex < 0 ? order.length : leftIndex) - (rightIndex < 0 ? order.length : rightIndex)
      );
    })
    .map(({ path: _path, ...example }) => example);
}

// Export sub-examples lookup
const subExampleCache = new Map<string, SubExample[] | undefined>();

export function getComponentSubExamples(slug: string): SubExample[] | undefined {
  if (!subExampleCache.has(slug)) {
    const sub = getSubExamples(slug);
    subExampleCache.set(slug, sub);
  }
  return subExampleCache.get(slug);
}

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
