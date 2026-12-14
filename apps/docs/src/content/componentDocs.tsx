import type { ApiProp } from '../docs-ui';

export type ComponentCategory = '通用' | '布局' | '导航' | '数据录入' | '数据展示' | '反馈';
export interface ComponentDoc {
  slug: string;
  title: string;
  category: ComponentCategory;
  description: string;
  props: ApiProp[];
}

const p = (name: string, type: string, description: string, defaultValue?: string): ApiProp => ({
  name,
  type,
  description,
  defaultValue,
});
const classNameProp = p('className', 'string', '自定义根元素 CSS 类');
function doc(
  slug: string,
  title: string,
  category: ComponentCategory,
  description: string,
  props: ApiProp[],
): ComponentDoc {
  return { slug, title, category, description, props: [...props, classNameProp] };
}

export const componentDocs: ComponentDoc[] = [
  doc(
    'icons',
    'Icons 图标',
    '通用',
    '内置必要 SVG 图标，支持局部 ReactNode 和 Provider 全局替换为 Lucide。',

    [
      p('icons', 'Partial<MicaIconSet>', 'MicaProvider 内部图标覆盖配置'),
      p('icon', 'ReactNode', '组件局部图标'),
      p('size', 'number | string', '内置图标尺寸', '16'),
    ],
  ),
  doc(
    'button',
    'Button 按钮',
    '通用',
    '用于触发即时操作，支持主次样式、图标、加载和切换状态。',

    [
      p('variant', "'default' | 'primary' | 'text' | 'danger'", '视觉类型', "'default'"),
      p('href', 'string', '传入后渲染为真正的 <a> 链接按钮'),
      p('loading', 'boolean', '显示加载状态并阻止点击', 'false'),
      p('toggle', 'boolean', '启用选中切换', 'false'),
    ],
  ),
  doc(
    'code-block',
    'CodeBlock 代码框',
    '通用',
    '用于展示和复制源码，支持行号、最大高度和复制降级。',
    [
      p('code', 'string', '要展示的源码'),
      p('language', 'string', '代码语言语义标记', "'tsx'"),
      p('showCopy', 'boolean', '显示复制按钮', 'true'),
      p('showLineNumbers', 'boolean', '显示行号', 'false'),
      p('maxHeight', 'number | string', '代码区域最大高度'),
    ],
  ),
  doc(
    'button-group',
    'ButtonGroup 按钮组',
    '通用',
    '将相关操作组合为紧凑的连续按钮。',

    [p('vertical', 'boolean', '使用纵向排列', 'false')],
  ),
  doc(
    'menu-button',
    'MenuButton 菜单按钮',
    '通用',
    '点击或悬停后显示操作菜单。',

    [
      p('menu', 'ReactNode', '下拉菜单内容'),
      p('trigger', "'click' | 'hover'", '打开方式', "'click'"),
      p('open', 'boolean', '受控打开状态'),
    ],
  ),
  doc(
    'split-button',
    'SplitButton 分割按钮',
    '通用',
    '主操作与备选菜单分离，适合保存、导出等场景。',

    [p('menu', 'ReactNode', '备选操作菜单'), p('onClick', 'MouseEventHandler', '主按钮点击事件')],
  ),
  doc(
    'file-button',
    'FileButton 文件选择',
    '通用',
    '使用原生文件选择器，将文件传输交给应用控制。',

    [
      p('accept', 'string', '允许选择的文件类型'),
      p('multiple', 'boolean', '允许多选', 'false'),
      p('showFileName', 'boolean', '在按钮后显示所选文件名', 'false'),
      p('onChange', '(files: File[]) => void', '文件变化回调'),
    ],
  ),
  doc(
    'panel',
    'Panel 面板',
    '布局',
    '带标题、工具栏、正文、页脚及通用加载/错误状态的基础容器。',

    [
      p('title', 'ReactNode', '标题内容'),
      p('collapsible', 'boolean', '允许折叠', 'false'),
      p('tools', 'ReactNode', '标题栏工具'),
      p('loading', 'boolean', '显示加载遮罩', 'false'),
      p('error', 'ReactNode', '显示错误内容'),
      p('onRetry', '() => void', '错误重试回调'),
    ],
  ),
  doc(
    'layout',
    'Layout 区域布局',
    '布局',
    '用于传统工作台的五区域布局，支持拖拽分栏、折叠、尺寸约束和键盘调整。',

    [
      p('region', 'LayoutRegion', 'LayoutPanel 所在区域'),
      p('size', 'number | string', '区域初始尺寸；拖拽后由内部尺寸状态接管'),
      p('minSize', 'number', '拖拽最小尺寸'),
      p('maxSize', 'number', '拖拽最大尺寸'),
      p('collapsible', 'boolean', '显示折叠按钮', 'false'),
      p('collapsedSize', 'number', '折叠后的轨道尺寸', '30'),
      p('resizable', 'boolean', '允许拖拽调整该面板', 'true'),
      p('onSizeChange', '(size: number) => void', '面板尺寸变化回调'),
      p('Layout resizable', 'boolean', '全局启用或禁用分隔条拖拽', 'true'),
      p('Layout gutterSize', 'number', '分隔条命中区域宽度', '5'),
      p('Layout onPanelResize', '(region, size) => void', '任意面板尺寸变化回调'),
    ],
  ),
  doc(
    'tabs',
    'Tabs 页签',
    '布局',
    '在有限空间内组织同级内容，支持工具区、滚动、四向位置、右键和关闭前拦截。',

    [
      p('activeKey', 'string', '受控活动页签'),
      p('onChange', '(key: string) => void', '页签变化回调'),
      p('addable', 'boolean', '显示新增按钮', 'false'),
      p('tools', 'ReactNode', '页签栏右侧工具内容'),
      p('tabPosition', "'top' | 'bottom' | 'left' | 'right'", '页签位置', "'top'"),
      p('scrollable', 'boolean', '显示滚动按钮', 'false'),
      p('onBeforeClose', '(key) => boolean | Promise<boolean>', '关闭前拦截'),
      p('closable', 'boolean', '为所有页签显示关闭按钮', 'false'),
      p('keepAlive', 'boolean', '切换时隐藏而非卸载面板，保留内部状态', 'false'),
    ],
  ),
  doc(
    'accordion',
    'Accordion 手风琴',
    '布局',
    '折叠展示多组内容，可允许一个或多个面板展开。',

    [
      p('activeKeys', 'string[]', '受控展开面板'),
      p('multiple', 'boolean', '允许多面板展开', 'false'),
    ],
  ),
  doc(
    'draggable',
    'Draggable 拖动',
    '布局',
    '通过 Pointer Events 拖动内容，可与 Droppable 组成统一拖放链路。',

    [
      p('axis', "'both' | 'x' | 'y'", '可拖动方向', "'both'"),
      p('position', '{ x, y }', '受控位置'),
      p('handle', 'string', '拖动把手选择器'),
      p('data', 'MicaDragData', '传递给 Droppable 的业务数据'),
      p('revert', 'boolean', '未被接收时回到起点', 'false'),
      p('onBeforeDrag', '(position) => boolean', '开始拖动前拦截'),
    ],
  ),
  doc(
    'droppable',
    'Droppable 放置目标',
    '布局',
    '同时支持 Pointer Events 拖放数据和原生文件/dataTransfer 拖放。',

    [
      p('accept', 'string[]', '接受的数据类型'),
      p('onMicaDrop', '(data) => void', '接收 Draggable 数据'),
      p('onDropData', '(data, event) => void', '接收原生 dataTransfer'),
      p('disabled', 'boolean', '禁用放置', 'false'),
    ],
  ),
  doc(
    'resizable',
    'Resizable 尺寸调整',
    '布局',
    '提供八方向缩放手柄和尺寸约束。',

    [
      p('width', 'number', '受控宽度'),
      p('minWidth', 'number', '最小宽度', '40'),
      p('handles', 'ResizeDirection[]', '启用的手柄方向'),
    ],
  ),
  doc(
    'menu',
    'Menu 菜单',
    '导航',
    '展示命令、子菜单、图标、快捷键和分隔线。',

    [
      p('onItemClick', '(key: Key) => void', '菜单项点击回调'),
      p('SubMenu openDelay / closeDelay', 'number', '子菜单悬停延迟'),
      p('SubMenu align', "'left' | 'right'", '子菜单边缘避让方向'),
    ],
  ),
  doc(
    'popover',
    'Popover 浮层',
    '反馈',
    '公开锚点/坐标浮层基元，支持翻转、滚动跟随、外部点击和统一层级。',
    [
      p('open', 'boolean', '受控打开状态'),
      p('anchorRef', 'RefObject<HTMLElement>', '锚点元素引用'),
      p('position', '{ x, y }', '鼠标或固定坐标'),
      p('placement', 'PopoverPlacement', '显示方向'),
      p('matchWidth', 'boolean', '匹配锚点宽度', 'false'),
      p('autoFlip', 'boolean', '空间不足时自动翻转', 'true'),
      p('closeOnOutsideClick / closeOnEscape', 'boolean', '外部点击和 Escape 关闭', 'true'),
    ],
  ),
  doc(
    'context-menu',
    'ContextMenu 右键菜单',
    '反馈',
    '在鼠标坐标处显示菜单，支持右键拦截、外部点击和 Escape 关闭。',
    [
      p('open', 'boolean', '受控打开状态'),
      p('position', '{ x, y }', '菜单显示坐标'),
      p('onClose', '() => void', '关闭回调'),
      p('useContextMenu', 'Hook', '提供 open、position、openAt、close'),
    ],
  ),
  doc(
    'loading-overlay',
    'LoadingOverlay 加载遮罩',
    '反馈',
    '可放在任意容器或全屏上的加载遮罩，统一加载状态和提示样式。',
    [
      p('loading', 'boolean', '是否显示遮罩', 'true'),
      p('text', 'ReactNode', '加载提示文字'),
      p('fullScreen', 'boolean', '使用全屏 Portal 遮罩', 'false'),
    ],
  ),
  doc(
    'check-box-group',
    'CheckBoxGroup 复选框组',
    '数据录入',
    '一个字段对应多个选中值，支持水平/垂直布局和 Form 数组绑定。',
    [
      p('options', 'CheckGroupOption[]', '可选项'),
      p('value', 'Array<string | number>', '受控选中数组'),
      p('direction', "'horizontal' | 'vertical'", '排列方向', "'horizontal'"),
    ],
  ),
  doc(
    'radio-group',
    'RadioGroup 单选组',
    '数据录入',
    '一个字段对应单个选中值，统一原生互斥和 Form 绑定。',
    [
      p('options', 'CheckGroupOption[]', '可选项'),
      p('value', 'string | number | null', '受控选中值'),
      p('direction', "'horizontal' | 'vertical'", '排列方向', "'horizontal'"),
    ],
  ),
  doc(
    'side-menu',
    'SideMenu 侧边导航',
    '导航',
    '基于 Tree 的可折叠侧边导航，折叠后悬停或聚焦显示浮动子菜单。',

    [
      p('data', 'TreeNode[]', '导航节点'),
      p('collapsed', 'boolean', '折叠为图标模式', 'false'),
      p('selectedKey', 'Key | null', '受控选中节点'),
      p('expandedKeys', 'Key[]', '受控展开节点'),
      p('onSelect', '(key, node) => void', '节点选择回调'),
    ],
  ),
  doc(
    'tree',
    'Tree 树形控件',
    '导航',
    '用于层级数据展示、勾选、搜索、键盘导航、编辑、懒加载和拖拽。',

    [
      p('data', 'TreeNode[]', '树节点数据'),
      p('expandedKeys', 'Key[]', '受控展开节点'),
      p('onSelect', '(key, node) => void', '节点选择回调'),
      p('checkbox', 'boolean | function', '显示复选和半选状态'),
      p('cascadeCheck', 'boolean', '父子级联勾选', 'false'),
      p('loadChildren', '(node) => Promise<TreeNode[]>', '懒加载子节点'),
      p('editable', 'boolean', '双击编辑节点标题', 'false'),
      p('draggable', 'boolean', '启用节点拖拽排序和移动', 'false'),
    ],
  ),
  doc(
    'pagination',
    'Pagination 分页',
    '导航',
    '对本地或远程数据进行分页导航，可组合首页、末页、跳页、刷新和自定义按钮。',

    [
      p('total', 'number', '总记录数'),
      p('pageSize', 'number', '每页记录数', '20'),
      p('layout', 'PaginationLayoutItem[]', '布局项组合'),
      p('links', 'number', '页码按钮数量', '5'),
      p('onRefresh', '() => void', '刷新按钮回调'),
      p('buttons', 'ReactNode', '自定义附加按钮'),
    ],
  ),
  doc(
    'form',
    'Form 表单',
    '数据录入',
    '内置字段状态、规则、异步校验和脏值提交的表单系统。',

    [
      p('initialValues', 'Values', '初始表单值'),
      p('onFinish', '(values) => void | Promise<void>', '校验通过回调'),
      p('dirtyOnly', 'boolean', '只提交变更字段', 'false'),
      p('validateOnChange', 'boolean', '输入时校验', 'false'),
      p('validateOnBlur', 'boolean', '失焦时校验', 'true'),
      p('validateOnSubmit', 'boolean', '提交时校验', 'true'),
      p('scrollToError', 'boolean', '校验失败后定位首个错误', 'true'),
      p('onSubmittingChange', '(submitting) => void', '提交状态变化回调'),
    ],
  ),
  doc(
    'text-box',
    'TextBox 文本框',
    '数据录入',
    '现代原生文本输入，支持图标、清除和表单绑定。',

    [
      p('value', 'string', '受控文本值'),
      p('clearable', 'boolean', '显示清空按钮', 'false'),
      p('invalid', 'boolean', '错误视觉状态', 'false'),
    ],
  ),
  doc(
    'textarea',
    'TextArea 多行文本',
    '数据录入',
    '支持字数统计、手动调整和自动高度的多行文本输入。',
    [
      p('value', 'string', '受控文本值'),
      p('autoSize', 'boolean | { minRows, maxRows }', '自动调整高度', 'false'),
      p('showCount', 'boolean', '显示字数统计', 'false'),
      p('resize', "'none' | 'both' | 'horizontal' | 'vertical'", '手动调整方向', "'vertical'"),
      p('maxLength', 'number', '最大字符数'),
    ],
  ),
  doc(
    'password-box',
    'PasswordBox 密码框',
    '数据录入',
    '基于原生密码输入，支持明文切换。',

    [
      p('revealable', 'boolean', '允许显示密码', 'true'),
      p('autoComplete', 'string', '原生自动填充类型', "'current-password'"),
    ],
  ),
  doc(
    'number-box',
    'NumberBox 数字框',
    '数据录入',
    '支持步长、精度、千分位、前后缀和自定义格式化。',

    [
      p('value', 'number | null', '受控数字值'),
      p('step', 'number', '增减步长', '1'),
      p('precision', 'number', '小数精度'),
      p('prefix / suffix', 'string', '数字前后缀'),
      p('groupSeparator', 'string', '千分位分隔符', "','"),
      p('formatter / parser', '(value) => string | (text) => number', '自定义格式化和解析'),
      p('editable', 'boolean', '允许直接输入，仍可步进', 'true'),
    ],
  ),
  doc(
    'search-box',
    'SearchBox 搜索框',
    '数据录入',
    '回车或点击按钮触发统一搜索回调，可附加搜索分类。',

    [
      p('onSearch', '(value, category?) => void', '搜索回调'),
      p('categories', 'SearchCategory[]', '分类选项'),
      p('category / defaultCategory', 'string', '受控或默认分类'),
      p('searchIcon', 'boolean', '显示搜索按钮', 'true'),
    ],
  ),
  doc(
    'check-box',
    'CheckBox 复选框',
    '数据录入',
    '原生复选输入及表单自动绑定。',

    [
      p('checked', 'boolean', '受控选中状态'),
      p('onChange', '(checked: boolean) => void', '状态变化回调'),
    ],
  ),
  doc(
    'radio-button',
    'RadioButton 单选框',
    '数据录入',
    '通过原生 name 组成单选组。',

    [p('value', 'string | number', '选项语义值'), p('name', 'string', '原生单选组名称')],
  ),
  doc(
    'switch-button',
    'SwitchButton 开关',
    '数据录入',
    '用于布尔状态的即时切换。',

    [p('checked', 'boolean', '受控开关状态'), p('checkedText', 'string', '开启状态文字')],
  ),
  doc(
    'slider',
    'Slider 滑块',
    '数据录入',
    '基于原生 range 的单值或范围选择，支持纵向和刻度。',

    [
      p('value', 'number | [number, number]', '受控数值'),
      p('range', 'boolean', '双滑块范围选择', 'false'),
      p('vertical', 'boolean', '纵向显示', 'false'),
      p('ticks', 'boolean | number | SliderTick[]', '显示刻度或刻度标签'),
      p('step', 'number', '步长', '1'),
      p('showValue', 'boolean', '显示当前值', 'false'),
    ],
  ),
  doc(
    'combo-box',
    'ComboBox 下拉选择',
    '数据录入',
    '支持过滤、键盘、多选、分组和远程选项的下拉输入。',

    [
      p('options', 'ComboOption[]', '本地选项'),
      p('dataSource', 'DataSource<ComboOption>', '远程选项数据源'),
      p('multiple', 'boolean', '允许多选', 'false'),
      p('groupField', 'keyof ComboOption | string', '选项分组字段'),
      p('limitToList', 'boolean', '失焦时拒绝非法自由文本', 'false'),
      p('searchDelay', 'number', '远程搜索去抖毫秒数', '0'),
      p('maxSelectedLabels', 'number', '多选摘要阈值'),
    ],
  ),
  doc(
    'tag-box',
    'TagBox 标签选择',
    '数据录入',
    '以可移除标签展示多值选择。',

    [
      p('value', 'ComboValue[]', '受控标签值'),
      p('options', 'ComboOption[]', '可选标签'),
      p('maxTags', 'number', '最多标签数'),
      p('renderTag', '(state) => ReactNode', '自定义标签渲染'),
      p('onTagClick', '(value, index) => void', '标签点击回调'),
    ],
  ),
  doc(
    'masked-box',
    'MaskedBox 掩码输入',
    '数据录入',
    '使用 0、A、* 或自定义令牌规则限制输入格式。',

    [
      p('mask', 'string', '输入格式掩码'),
      p('tokenRules', 'Record<string, MaskRule>', '自定义令牌正则或判断函数'),
      p('onChange', '(value, rawValue) => void', '格式化值与原值回调'),
      p('onComplete', '(value, rawValue) => void', '输入完整时回调'),
    ],
  ),
  doc(
    'combo-tree',
    'ComboTree 树下拉',
    '数据录入',
    '在下拉弹层中选择层级节点，支持搜索、多选、级联和懒加载。',

    [
      p('data', 'TreeNode[]', '树节点数据'),
      p('value', 'Key | Key[] | null', '受控选中节点'),
      p('multiple', 'boolean', '使用复选多选', 'false'),
      p('checkbox / cascadeCheck', 'boolean', '复选列和父子级联'),
      p('filterable', 'boolean', '显示搜索输入框', 'false'),
      p('loadChildren', '(node) => Promise<TreeNode[]>', '首次展开时加载子节点'),
      p('maxSelectedLabels', 'number', '多选摘要阈值'),
    ],
  ),
  doc(
    'combo-grid',
    'ComboGrid 表格下拉',
    '数据录入',
    '通过表格展示和选择复杂选项，支持搜索和多选。',

    [
      p('displayField', 'keyof T | string', '输入框显示字段'),
      p('multiple', 'boolean', '允许多选', 'false'),
      p('filterable', 'boolean', '显示搜索输入框', 'true'),
      p('popupWidth', 'number', '弹层宽度', '480'),
    ],
  ),
  doc(
    'combo-tree-grid',
    'ComboTreeGrid 树表格下拉',
    '数据录入',
    '组合 TreeGrid 与输入框，支持层级列、搜索、多选、级联和懒加载。',
    [
      p('rows', 'T[]', '层级行数据'),
      p('treeField', 'keyof T | string', '显示树结构的列'),
      p('displayField', 'keyof T | string', '输入框显示字段'),
      p('multiple', 'boolean', '使用复选多选', 'false'),
      p('cascadeCheck', 'boolean', '父子级联勾选', 'false'),
      p('filterable', 'boolean', '显示搜索输入框', 'true'),
      p('loadChildren', '(row) => Promise<T[]>', '懒加载子节点'),
    ],
  ),
  doc('rate', 'Rate 评分', '数据录入', '支持半星、清除、提示文案、键盘和 Form 绑定。', [
    p('value', 'number', '受控评分'),
    p('count', 'number', '图标数量', '5'),
    p('allowHalf', 'boolean', '允许半星', 'false'),
    p('allowClear', 'boolean', '再次点击清除评分', 'true'),
    p('readOnly / disabled', 'boolean', '只读或禁用', 'false'),
    p('tooltips', 'string[]', '每个评分的提示文字'),
  ]),
  doc(
    'timeline',
    'Timeline 时间线',
    '数据展示',
    '纵向或横向展示事件流，支持反序、自定义节点和待处理项。',
    [
      p('items', 'TimelineItem[]', '时间线项目'),
      p('orientation', "'vertical' | 'horizontal'", '排列方向', "'vertical'"),
      p('reverse', 'boolean', '反转项目顺序', 'false'),
      p('renderItem', '(item, index) => ReactNode', '自定义项目内容'),
      p('pending', 'ReactNode', '末尾待处理内容'),
    ],
  ),
  doc('swiper', 'Swiper 轮播', '数据展示', '支持自动播放、循环、箭头、圆点、键盘和悬停暂停。', [
    p('items', 'ReactNode[]', '轮播内容'),
    p('activeIndex', 'number', '受控索引'),
    p('autoplay', 'boolean', '自动播放', 'false'),
    p('interval', 'number', '自动播放间隔毫秒数', '4000'),
    p('loop', 'boolean', '循环切换', 'true'),
    p('showArrows / showDots', 'boolean', '显示箭头和圆点', 'true'),
    p('pauseOnHover', 'boolean', '悬停或聚焦时暂停', 'true'),
  ]),
  doc(
    'collapse-transition',
    'CollapseTransition 折叠动画',
    '布局',
    '用 grid 行高过渡平滑展开或折叠内容，支持退出回调和自定义时长。',
    [
      p('open', 'boolean', '是否展开'),
      p('duration', 'number', '动画毫秒数', '180'),
      p('onExited', '() => void', '折叠动画结束后回调'),
    ],
  ),
  doc(
    'connection-line',
    'ConnectionLine 连接线',
    '数据展示',
    '用于审批流、流程图和拓扑图，通过元素引用或坐标连接节点，支持曲线、虚线、箭头和流动动画。',
    [
      p('from', 'ConnectionAnchor', '起点坐标或元素引用'),
      p('to', 'ConnectionAnchor', '终点坐标或元素引用'),
      p('curve', 'boolean', '使用贝塞尔曲线', 'true'),
      p('dashed', 'boolean', '显示虚线', 'false'),
      p('animated', 'boolean', '显示流动动画', 'false'),
      p('arrow', 'boolean', '显示箭头', 'true'),
      p('markerSize', 'number', '箭头尺寸', '7'),
    ],
  ),
  doc(
    'drawer',
    'Drawer 抽屉',
    '反馈',
    '复用 WindowBase 的侧边抽屉，支持四边停靠、遮罩和焦点管理。',
    [
      p('placement', "'left' | 'right' | 'top' | 'bottom'", '停靠方向', "'right'"),
      p('width', 'number | string', '抽屉宽度或高度', '380'),
      p('modal', 'boolean', '显示遮罩并限制焦点', 'true'),
      p('closeOnMaskClick', 'boolean', '点击遮罩关闭', 'true'),
    ],
  ),
  doc(
    'calendar',
    'Calendar 日历',
    '数据录入',
    '独立日期面板，支持范围限制和日期自定义渲染。',

    [
      p('value', 'Date | null', '受控日期'),
      p('disabledDate', '(date: Date) => boolean', '禁用日期'),
      p('weekStartsOn', '0 | 1', '每周起始日', '1'),
      p('showWeekNumber', 'boolean', '显示 ISO 周号', 'false'),
    ],
  ),
  doc(
    'date-box',
    'DateBox 日期选择',
    '数据录入',
    '文本输入与日历弹层结合的日期选择器。',

    [
      p('value', 'Date | null', '受控日期'),
      p('format / parse', '(date) => string | (text) => Date | null', '自定义格式化和解析'),
      p('showTime / showSeconds', 'boolean', '选择时间及秒'),
      p('okText / closeText', 'string', '时间面板按钮文案'),
    ],
  ),
  doc(
    'time-spinner',
    'TimeSpinner 时间微调',
    '数据录入',
    '通过输入或步进按钮调整时间字符串。',

    [
      p('value', 'string', 'HH:mm:ss 时间值'),
      p('step', 'number', '秒数步长', '60'),
      p('showSeconds', 'boolean', '显示秒', 'true'),
    ],
  ),
  doc(
    'time-picker',
    'TimePicker 时间选择',
    '数据录入',
    '通过时、分、秒候选面板选择时间，支持 12 小时制和确定/关闭操作。',
    [
      p('value', 'string', '受控时间值'),
      p('showSeconds', 'boolean', '显示秒候选列', 'true'),
      p('hour12', 'boolean', '使用 12 小时制和 AM/PM', 'false'),
      p('okText', 'string', '确定按钮文案'),
      p('closeText', 'string', '关闭按钮文案'),
    ],
  ),
  doc(
    'date-time-spinner',
    'DateTimeSpinner 日期时间',
    '数据录入',
    '在同一个 Date 值中选择日期和时间。',

    [
      p('value', 'Date | null', '受控日期时间'),
      p('onChange', '(date: Date | null) => void', '日期时间变化回调'),
    ],
  ),
  doc(
    'data-grid',
    'DataGrid 数据表格',
    '数据展示',
    '完整后台表格，支持查询、编辑、固定列、分组和虚拟行。',

    [
      p('dataSource', 'DataSource<T>', '远程数据源'),
      p('selectionMode', "'none' | 'single' | 'multiple'", '选择模式', "'none'"),
      p('editMode', "'none' | 'cell' | 'row'", '编辑模式', "'none'"),
      p('virtualScroll', 'boolean', '启用固定行高虚拟化', 'false'),
      p('columnSettings', 'boolean', '显示列显隐设置菜单', 'false'),
      p('fitColumns', 'boolean', '按容器宽度均分弹性列', 'false'),
      p('editableRows', 'EditableRowsStore<T>', '行变更集和撤销/提交工作区'),
      p('groupField', 'keyof T | string', '行分组字段'),
      p('renderDetail', '(row) => ReactNode', '展开详情行内容'),
      p('checkedKeys / indeterminateKeys', 'Key[]', '勾选与半选行'),
      p('DataGridHandle', 'ref', '开始/结束/取消编辑和滚动定位'),
    ],
  ),
  doc(
    'property-grid',
    'PropertyGrid 属性表格',
    '数据展示',
    '用于配置项和属性编辑的两列表格，支持分组、逐行编辑器和校验。',
    [
      p('rows', 'PropertyGridRow[]', '属性行数据'),
      p('showGroup', 'boolean', '按 group 字段分组', 'true'),
      p('editor', 'PropertyEditor | function', '每行编辑器类型或自定义渲染'),
      p('onRowsChange', '(rows) => void', '属性值变化回调'),
    ],
  ),
  doc(
    'tree-grid',
    'TreeGrid 树表格',
    '数据展示',
    '在表格中展示层级数据，支持复选级联、懒加载、同层排序、搜索和拖拽。',

    [
      p('treeField', 'keyof T | string', '显示树结构的列'),
      p('childrenField', 'keyof T | string', '子节点字段', "'children'"),
      p('hasChildrenField', 'keyof T | string', '远程懒加载占位字段', "'hasChildren'"),
      p('expandedKeys', 'Key[]', '受控展开行'),
      p('checkbox / cascadeCheck', 'boolean', '复选列和父子级联'),
      p('checkedKeys / indeterminateKeys', 'Key[]', '受控勾选和半选'),
      p('loadChildren', '(row) => Promise<T[]>', '懒加载子节点'),
      p('draggable', 'boolean', '启用行拖拽移动', 'false'),
    ],
  ),
  doc(
    'data-list',
    'DataList 数据列表',
    '数据展示',
    '使用自定义行渲染的轻量列表，支持选择、分组、复选和远程数据。',

    [
      p('renderItem', '(row, index) => ReactNode', '列表项渲染'),
      p('dataSource', 'DataSource<T>', '远程数据源'),
      p('groupField', 'keyof T | string', '分组字段'),
      p('groupCollapsible', 'boolean', '允许折叠分组', 'false'),
      p('checkbox', 'boolean | function', '显示独立复选框', 'false'),
    ],
  ),
  doc(
    'virtual-scroll',
    'VirtualScroll 虚拟列表',
    '数据展示',
    '只渲染可视窗口附近的固定高度项目。',

    [
      p('itemHeight', 'number', '项目固定高度'),
      p('overscan', 'number', '额外渲染行数', '4'),
      p('rowKey', 'keyof T | function', '项目稳定身份'),
    ],
  ),
  doc(
    'progress-bar',
    'ProgressBar 进度条',
    '数据展示',
    '展示任务完成比例及状态。',

    [
      p('value', 'number', '当前进度', '0'),
      p('max', 'number', '最大值', '100'),
      p('status', "'normal' | 'success' | 'danger'", '进度状态', "'normal'"),
    ],
  ),
  doc(
    'window',
    'Window 桌面窗口',
    '布局',
    '桌面窗口支持拖动、缩放、容器边界、居中、inline、窗口栈和最小化任务栏。',
    [
      p('position', '{ x, y }', '受控窗口位置'),
      p('size', '{ width, height }', '受控窗口尺寸'),
      p('draggable', 'boolean', '允许标题栏拖动', 'true'),
      p('resizable', 'boolean', '允许八方向缩放', 'true'),
      p('container', 'HTMLElement | function', '限制拖动和缩放范围的容器'),
      p('inline', 'boolean', '在当前文档流中内联渲染', 'false'),
      p('centered', 'boolean', '打开时在容器或视口居中', 'false'),
      p('windowState', "'normal' | 'maximized' | 'minimized'", '受控窗口状态'),
      p('onWindowStateChange', '(state) => void', '窗口状态变化回调'),
    ],
  ),
  doc(
    'dialog',
    'Dialog 对话框',
    '反馈',
    '支持焦点管理、Escape 和遮罩关闭的模态窗口。',

    [
      p('open', 'boolean', '受控打开状态'),
      p('modal', 'boolean', '模态模式', 'true'),
      p('closeOnMaskClick', 'boolean', '点击遮罩关闭', 'true'),
    ],
  ),
  doc(
    'messager',
    'Messager 消息服务',
    '反馈',
    '使用 Promise 调用 alert、confirm、prompt，或打开可更新的进度消息。',

    [
      p('alert', '(options) => Promise<void>', '提示消息'),
      p('confirm', '(options) => Promise<boolean>', '确认消息'),
      p('prompt', '(options) => Promise<string | null>', '输入消息'),
      p('progress', '(options) => { update, close }', '可更新和关闭的进度消息'),
    ],
  ),
  doc(
    'toast',
    'Toast 全局通知',
    '反馈',
    '轻量、自动关闭的全局反馈通知，位置由 ToastProvider 统一配置。',

    [
      p('open', '(options) => number', '显示通知并返回 ID'),
      p('info / success / warning / danger', '(content, duration?) => number', '常用类型快捷方法'),
      p('duration', 'number', '自动关闭毫秒数，0 为常驻', '3000'),
      p('placement', 'ToastPlacement', 'ToastProvider 的位置配置', "'topRight'"),
    ],
  ),
  doc(
    'tooltip',
    'Tooltip 文字提示',
    '反馈',
    '悬停或键盘聚焦时显示辅助说明，支持延迟、鼠标跟随和自动翻转。',

    [
      p('content', 'ReactNode', '提示内容'),
      p('position', "'top' | 'bottom' | 'left' | 'right'", '显示方向', "'top'"),
      p('showDelay / hideDelay', 'number', '显示和隐藏延迟毫秒数'),
      p('trackMouse', 'boolean', '跟随鼠标坐标', 'false'),
      p('open / onOpenChange', 'boolean | function', '受控显隐'),
    ],
  ),
];

export function getComponentDoc(slug: string): ComponentDoc | undefined {
  return componentDocs.find((item) => item.slug === slug);
}
