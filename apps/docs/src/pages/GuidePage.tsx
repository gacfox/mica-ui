import { Button } from '@gacfox/mica-ui';
import { ApiTable, CodeBlock, GuideSection, PageHeader } from '../docs-ui';
import { navigate } from '../router';
import { p } from '../content/docs/helpers';
import IconsExample from '../examples/IconsExample';
import DataSourceGuideExample from '../examples/DataSourceGuideExample';
import EditableRowsGuideExample from '../examples/EditableRowsGuideExample';
import { NotFound } from './ComponentDocPage';

const installCode = `npm install @gacfox/mica-ui`;
const providerCode = `import { MicaProvider } from '@gacfox/mica-ui';
import '@gacfox/mica-ui/styles.css';

root.render(
  <MicaProvider theme="classic-blue" size="middle">
    <App />
  </MicaProvider>,
);`;
const themeCode = `const brand = defineTheme({
  name: 'brand-violet',
  extends: 'classic-blue',
  tokens: {
    primaryColor: '#72558d',
    focusRingColor: '#8c6da5',
  },
});

<MicaProvider theme={brand}><App /></MicaProvider>`;
const controlledCode = `// 非受控：组件管理内部状态
<TextBox defaultValue="Mica" onChange={setValue} />

// 受控：外部状态是唯一数据源
<TextBox value={value} onChange={setValue} />

// 其他组件使用相同约定
<Dialog open={open} onOpenChange={setOpen} />`;
const formCode = `const form = useForm({ email: '' });

<Form form={form} dirtyOnly onFinish={save}>
  <FormField
    name="email"
    label="邮箱"
    rules={[
      { required: true },
      { type: 'email' },
      { validator: checkEmailAvailable },
    ]}
  >
    <TextBox />
  </FormField>
</Form>;

// 局部校验、只提交变更字段、重置校验和脏状态
await form.validateFields(['email']);
const dirtyValues = form.getDirtyValues();
form.resetValidation();
form.resetDirty();`;
const advancedFormCode = `registerRule('startsWithMica', (value) =>
  String(value).startsWith('Mica') ? undefined : '必须以 Mica 开头',
);

const form = useForm({ users: [], password: '', confirmation: '' });
const users = useFieldArray(form, 'users');

<Form form={form} validateOnChange scrollToError>
  <FormField name="confirmation" rules={[{ equals: 'password' }]}>
    <PasswordBox />
  </FormField>
  <Button onClick={() => users.append({ name: '' })}>添加用户</Button>
</Form>;`;
const dataCode = `const source = new DataSource<User>({
  load: async (query, signal) => {
    const response = await fetch(buildUrl(query), { signal });
    return response.json(); // { rows, total }
  },
  cacheTime: 30_000,
  retries: 1,
});

<DataGrid dataSource={source} rowKey="id" filterable>
  <GridColumn field="name" title="姓名" sortable />
</DataGrid>`;

const content: Record<string, { title: string; description: string }> = {
  'getting-started': { title: '快速开始', description: '在现有 React 项目中安装并使用 Mica UI。' },
  controlled: { title: '受控与非受控', description: '统一、可预测的状态所有权约定。' },
  icons: {
    title: '图标与 Lucide',
    description: '使用内置 SVG 图标，或按局部和全局方式接入 Lucide。',
  },
  theming: { title: '主题与定制', description: '使用设计令牌换肤，而不是覆盖大量组件选择器。' },
  form: { title: 'Form 表单', description: '字段状态、同步规则和 Promise 异步校验。' },
  'data-source': {
    title: 'DataSource 数据管理',
    description: '统一处理本地组件与远程服务之间的数据查询。',
  },
  'editable-rows': {
    title: 'EditableRowsStore 行编辑',
    description: '维护行变更集，支持批量提交与一键撤销。',
  },
  accessibility: { title: '可访问性与 SSR', description: '键盘、焦点、语义和服务端渲染约定。' },
};

export default function GuidePage({ slug }: { slug: string }) {
  const page = content[slug];
  if (!page) return <NotFound />;
  return (
    <article className="doc-page">
      <PageHeader eyebrow="GUIDE" title={page.title} description={page.description} />
      {slug === 'getting-started' && (
        <>
          <GuideSection title="安装">
            <p>项目需要 React 18 或 React 19。组件库不依赖第三方 UI、日期或状态管理包。</p>
            <CodeBlock code={installCode} language="bash" />
          </GuideSection>
          <GuideSection title="配置 Provider">
            <p>
              Provider 提供主题、语言和尺寸上下文。样式只需导入一次；需要全局 Toast 或 Messager
              时，再嵌套对应的 Provider。
            </p>
            <CodeBlock code={providerCode} />
          </GuideSection>
          <GuideSection title="下一步">
            <div className="doc-actions">
              <Button variant="primary" onClick={() => navigate('/components/button')}>
                浏览组件
              </Button>
              <Button onClick={() => navigate('/themes')}>定制主题</Button>
            </div>
          </GuideSection>
        </>
      )}
      {slug === 'controlled' && (
        <GuideSection title="状态约定">
          <p>
            受控属性存在时，组件只通知变更，不修改外部值；未提供时由内部状态管理。切换两种模式前应保持初始值和默认值的语义清晰。
          </p>
          <CodeBlock code={controlledCode} />
        </GuideSection>
      )}
      {slug === 'icons' && (
        <>
          <GuideSection title="内置与第三方图标">
            <p>
              内置图标使用 currentColor，并默认作为装饰元素隐藏。传入 title 或 aria-label
              时可作为可访问图像。业务组件的 icon 属性接受任意 ReactNode，Provider 的 icons
              配置则覆盖内部默认图标。
            </p>
            <IconsExample />
          </GuideSection>
          <GuideSection title="安装 Lucide">
            <CodeBlock code={`npm install lucide-react`} language="bash" />
            <CodeBlock
              code={`import { Search, X, LoaderCircle } from 'lucide-react';

// 局部：直接传入 ReactNode
<Button icon={<Search size={16} />}>搜索</Button>

// 全局：替换组件内部图标，未配置项继续使用内置图标
<MicaProvider icons={{ search: Search, close: X, loading: LoaderCircle }}>
  <App />
</MicaProvider>`}
            />
          </GuideSection>
        </>
      )}
      {slug === 'theming' && (
        <>
          <GuideSection title="三层令牌">
            <p>
              基础层定义字体、密度和圆角；语义层描述表面、文字和状态；组件层只在必要时覆盖语义映射。三套皮肤共享结构，因此切换主题不会改变布局。
            </p>
          </GuideSection>
          <GuideSection title="创建品牌主题">
            <CodeBlock code={themeCode} />
            <Button onClick={() => navigate('/themes')}>打开主题实验室</Button>
          </GuideSection>
        </>
      )}
      {slug === 'form' && (
        <>
          <GuideSection title="内置 FormStore">
            <p>
              表单跟踪 values、touched、dirty、validating、isSubmitting 和
              errors。输入组件可以独立使用，也可以通过 FormField 自动绑定。dirtyOnly
              只提交变更字段，scrollToError 会在校验失败后定位首个错误字段。
            </p>
            <CodeBlock code={formCode} />
          </GuideSection>
          <GuideSection title="规则、动态字段与局部提交">
            <p>
              规则支持 length、range、equals、remote、参数化 type 和注册表自定义规则；
              validateFields 可只校验部分字段。useFieldArray
              提供动态字段的追加、删除和移动，并自动触发 FormStore 更新。
            </p>
            <CodeBlock code={advancedFormCode} />
          </GuideSection>
          <GuideSection title="异步校验">
            <p>
              每次校验都有字段版本号。旧值对应的 Promise
              即使后完成，也不会覆盖新值结果；校验器抛出的错误会进入字段错误状态。远程规则支持
              debounce 和自定义错误文案。
            </p>
          </GuideSection>
        </>
      )}
      {slug === 'data-source' && (
        <>
          <GuideSection title="统一查询模型">
            <p>
              查询包含 page、pageSize、search、filters 和
              sorts。加载函数由应用注入，不绑定特定请求库或后端协议。
            </p>
            <CodeBlock code={dataCode} />
          </GuideSection>
          <GuideSection title="请求生命周期">
            <p>
              相同查询自动去重；查询变化取消旧请求；过期响应不会覆盖新数据。支持缓存、强制刷新、失效和有限重试。
            </p>
          </GuideSection>
          <DataSourceGuideExample />
          <ApiTable
            title="DataSourceOptions 构造配置"
            kind="types"
            props={[
              p(
                'load',
                '(query: DataQuery, signal: AbortSignal) => Promise<DataResult<T>>',
                '数据加载函数',
              ),
              p('initialQuery', 'Partial<DataQuery>', '初始查询条件', '{ page: 1, pageSize: 20 }'),
              p('cacheTime', 'number', '查询结果缓存毫秒数', '30_000'),
              p('retries', 'number', '请求失败后的重试次数', '0'),
            ]}
          />
          <ApiTable
            title="DataSource 方法"
            kind="methods"
            props={[
              p(
                'load',
                '(query?: DataQuery, force?: boolean) => Promise<DataResult<T>>',
                '按查询加载数据',
              ),
              p(
                'setQuery',
                '(patch: Partial<DataQuery>, force?: boolean) => Promise<DataResult<T>>',
                '合并查询条件并加载；过滤/排序变化自动回到第 1 页',
              ),
              p('refresh', '() => Promise<DataResult<T>>', '跳过缓存强制刷新当前查询'),
              p('invalidate', '() => void', '清空缓存'),
              p('destroy', '() => void', '中止请求并清空缓存与订阅'),
              p('getSnapshot', '() => DataSourceSnapshot<T>', '获取当前快照'),
              p('subscribe', '(listener: () => void) => () => void', '订阅快照变化'),
            ]}
          />
          <ApiTable
            title="DataQuery / DataResult 类型"
            kind="types"
            props={[
              p('page', 'number', '页码'),
              p('pageSize', 'number', '每页条数'),
              p('search', 'string', '搜索关键字'),
              p('filters', 'Record<string, unknown>', '列过滤值'),
              p('sorts', 'GridSort[]', '排序条件'),
              p('rows', 'T[]', 'DataResult：当前页数据'),
              p('total', 'number', 'DataResult：总记录数'),
            ]}
          />
        </>
      )}
      {slug === 'editable-rows' && (
        <>
          <GuideSection title="变更集工作区">
            <p>
              EditableRowsStore 以初始数据为基线记录 inserted、updated、deleted
              变更。可编辑表格可以把 DataSource 加载结果同步到 store，确认时调用
              acceptChanges，撤销时调用 rejectChanges。
            </p>
          </GuideSection>
          <EditableRowsGuideExample />
          <ApiTable
            title="useEditableRows / EditableRowsStore"
            kind="methods"
            description="const { store, snapshot } = useEditableRows(rowKey, initialRows)"
            props={[
              p('setRows', '(rows: T[]) => void', '重置基线和当前行，并清空变更记录'),
              p('appendRow', '(row: T) => void', '追加新行'),
              p('insertRow', '(index: number, row: T) => void', '在指定位置插入新行'),
              p('updateRow', '(key: unknown, patch: Partial<T>) => void', '按主键局部更新行'),
              p('deleteRow', '(key: unknown) => void', '按主键删除行'),
              p('getChanges', '() => RowChanges<T>', '获取 inserted / updated / deleted'),
              p('acceptChanges', '() => void', '将当前行设为新基线并清空变更'),
              p('rejectChanges', '() => void', '恢复到基线并清空变更'),
              p('getSnapshot', '() => EditableRowsSnapshot<T>', '获取 { rows, changes }'),
              p('subscribe', '(listener: () => void) => () => void', '订阅变更'),
            ]}
          />
          <ApiTable
            title="RowChanges / EditableRowsSnapshot 类型"
            kind="types"
            props={[
              p('inserted', 'T[]', '新增行列表'),
              p('updated', 'T[]', '修改后的行列表'),
              p('deleted', 'T[]', '被删除的基线行列表'),
              p('rows', 'T[]', '当前全部行数据'),
              p('changes', 'RowChanges<T>', '当前变更集'),
            ]}
          />
        </>
      )}
      {slug === 'accessibility' && (
        <>
          <GuideSection title="键盘与焦点">
            <ul>
              <li>Tabs 支持横向/纵向方向键、Home 和 End。</li>
              <li>Tree 支持方向键展开、折叠和移动焦点，Enter/空格选择。</li>
              <li>Layout 分隔条支持方向键调整尺寸，Enter 折叠或展开。</li>
              <li>Dialog、Window、Drawer 圈定焦点，支持 Escape，并在关闭后恢复焦点。</li>
              <li>ComboBox、ComboTree、ComboGrid 和 ComboTreeGrid 支持键盘选择。</li>
              <li>Swiper、Rate 和分页控件提供可聚焦的键盘操作。</li>
              <li>输入组件透传原生属性和 ARIA 属性。</li>
            </ul>
          </GuideSection>
          <GuideSection title="服务端渲染">
            <p>
              组件不会在模块初始化阶段访问 DOM。Portal 在 SSR 阶段不输出，浏览器 effect
              在客户端执行。
            </p>
          </GuideSection>
        </>
      )}
    </article>
  );
}
