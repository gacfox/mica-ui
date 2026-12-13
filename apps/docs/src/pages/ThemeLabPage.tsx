import { useMemo, useState } from 'react';
import {
  Button,
  CheckBox,
  ComboBox,
  DataGrid,
  GridColumn,
  MicaProvider,
  Panel,
  ProgressBar,
  TabPanel,
  Tabs,
  TextBox,
  builtInThemes,
  defineTheme,
  useToast,
  type BuiltInThemeName,
  type MicaTheme,
} from '@gacfox/mica-ui';
import { CodeBlock, PageHeader } from '../docs-ui';

const previewRows = [
  { id: 1, name: 'Design tokens', status: '已完成' },
  { id: 2, name: 'Documentation', status: '进行中' },
];

export default function ThemeLabPage({ onApply }: { onApply: (theme: MicaTheme) => void }) {
  const toast = useToast();
  const [base, setBase] = useState<BuiltInThemeName>('classic-blue');
  const [primary, setPrimary] = useState(builtInThemes['classic-blue'].tokens.primaryColor);
  const [radius, setRadius] = useState('3px');
  const [fontSize, setFontSize] = useState('13px');
  const theme = useMemo(
    () =>
      defineTheme({
        name: 'custom-brand',
        extends: base,
        tokens: {
          primaryColor: primary,
          primaryHoverColor: primary,
          focusRingColor: primary,
          borderRadius: radius,
          fontSize,
        },
      }),
    [base, primary, radius, fontSize],
  );
  const code = `const customTheme = defineTheme({
  name: 'custom-brand',
  extends: '${base}',
  tokens: {
    primaryColor: '${primary}',
    focusRingColor: '${primary}',
    borderRadius: '${radius}',
    fontSize: '${fontSize}',
  },
});`;

  function selectBase(name: BuiltInThemeName) {
    setBase(name);
    setPrimary(builtInThemes[name].tokens.primaryColor);
  }

  return (
    <article className="doc-page theme-lab-page">
      <PageHeader
        eyebrow="THEME LAB"
        title="主题实验室"
        description="修改语义令牌并实时预览，让组件适配你的品牌，而不是重写组件样式。"
      />
      <div className="theme-presets">
        {(Object.keys(builtInThemes) as BuiltInThemeName[]).map((name) => (
          <button
            key={name}
            type="button"
            className={`theme-preset theme-preset--${name}`}
            aria-pressed={base === name}
            onClick={() => selectBase(name)}
          >
            <span className="theme-preset__preview">
              <i />
              <i />
              <i />
            </span>
            <strong>
              {name === 'classic-blue' ? '经典蓝' : name === 'slate-gray' ? '石板灰' : '墨黑'}
            </strong>
            <small>{name}</small>
          </button>
        ))}
      </div>
      <div className="theme-lab">
        <Panel title="设计令牌" className="theme-lab__controls">
          <div className="token-field">
            <label htmlFor="token-primary">主色</label>
            <div>
              <input
                id="token-primary"
                type="color"
                value={primary}
                onChange={(event) => setPrimary(event.target.value)}
              />
              <TextBox value={primary} onChange={setPrimary} />
            </div>
          </div>
          <div className="token-field">
            <label htmlFor="token-radius">圆角</label>
            <ComboBox
              id="token-radius"
              value={radius}
              filterable={false}
              options={['0px', '2px', '3px', '6px'].map((value) => ({ value, label: value }))}
              onChange={(value) => setRadius(String(value))}
            />
          </div>
          <div className="token-field">
            <label htmlFor="token-font">字号</label>
            <ComboBox
              id="token-font"
              value={fontSize}
              filterable={false}
              options={['12px', '13px', '14px', '16px'].map((value) => ({ value, label: value }))}
              onChange={(value) => setFontSize(String(value))}
            />
          </div>
          <div className="theme-lab__actions">
            <Button
              variant="primary"
              onClick={() => {
                onApply(theme);
                toast.success('自定义主题已应用到官网');
              }}
            >
              应用到全站
            </Button>
            <Button onClick={() => selectBase(base)}>重置主色</Button>
          </div>
        </Panel>
        <MicaProvider theme={theme} className="theme-lab__preview">
          <Panel title="实时预览" tools={<Button size="small">设置</Button>}>
            <Tabs defaultActiveKey="components">
              <TabPanel tabKey="components" title="组件">
                <div className="theme-preview__toolbar">
                  <Button variant="primary">主要按钮</Button>
                  <Button>次要按钮</Button>
                  <TextBox placeholder="输入内容" clearable />
                  <CheckBox defaultChecked>已启用</CheckBox>
                </div>
                <ProgressBar value={72} />
                <DataGrid rows={previewRows} rowKey="id" selectionMode="single">
                  <GridColumn field="name" title="任务" />
                  <GridColumn field="status" title="状态" />
                </DataGrid>
              </TabPanel>
              <TabPanel tabKey="tokens" title="说明">
                主题只改变视觉令牌，不改变组件的结构、交互和布局尺寸关系。
              </TabPanel>
            </Tabs>
          </Panel>
        </MicaProvider>
      </div>
      <section className="theme-code">
        <h2>生成代码</h2>
        <CodeBlock code={code} />
      </section>
    </article>
  );
}
