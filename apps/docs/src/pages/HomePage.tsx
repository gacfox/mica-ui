import { Button, DataList, Panel } from '@gacfox/mica-ui';
import { navigate } from '../router';
import { CodeBlock } from '../docs-ui';

const quickStart = `import { Button, MicaProvider } from '@gacfox/mica-ui';
import '@gacfox/mica-ui/styles.css';

export function App() {
  return (
    <MicaProvider theme="classic-blue">
      <Button variant="primary">开始使用</Button>
    </MicaProvider>
  );
}`;

const features = [
  {
    id: 1,
    name: '三套经典皮肤',
    description: '经典蓝、石板灰与墨黑，支持动态切换和自定义设计令牌。',
  },
  {
    id: 2,
    name: '现代 React API',
    description: 'React 18/19、TypeScript、Hooks，以及一致的受控与非受控状态。',
  },
  {
    id: 3,
    name: '生产级数据组件',
    description: 'DataGrid 行编辑与变更集、Tree 权限树、级联半选、懒加载、搜索和拖拽。',
  },
  {
    id: 4,
    name: '经典桌面工作台',
    description: 'Layout 分栏拖拽、多页签、浮动菜单、Window 任务栏和 Drawer。',
  },
  {
    id: 5,
    name: '内置数据管理',
    description: 'FormStore、DataSource、异步校验、请求取消、缓存与虚拟滚动。',
  },
  {
    id: 6,
    name: '完整工程能力',
    description: '键盘交互、焦点管理、SSR、单元测试与浏览器视觉回归。',
  },
];

export default function HomePage() {
  return (
    <div className="home-page">
      <div className="home-top-grid">
        <Panel title="欢迎使用 Mica UI" tools={<span className="home-version">v0.1.0</span>}>
          <div className="home-welcome">
            <div className="home-welcome__mark">M</div>
            <div>
              <h1>Mica UI 组件库</h1>
              <p>复古外表，现代内核。一套受早期 EasyUI 启发的通用 React 组件库。</p>
              <div className="home-actions">
                <Button variant="primary" onClick={() => navigate('/guide/getting-started')}>
                  快速开始
                </Button>
                <Button onClick={() => navigate('/components/button')}>浏览组件</Button>
                <Button onClick={() => navigate('/themes')}>主题实验室</Button>
              </div>
            </div>
          </div>
        </Panel>
        <Panel title="常用文档">
          <nav className="home-shortcuts" aria-label="常用文档">
            <button type="button" onClick={() => navigate('/guide/getting-started')}>
              <strong>快速开始</strong>
              <span>安装并创建第一个组件</span>
            </button>
            <button type="button" onClick={() => navigate('/guide/theming')}>
              <strong>主题与定制</strong>
              <span>设计令牌与品牌皮肤</span>
            </button>
            <button type="button" onClick={() => navigate('/guide/form')}>
              <strong>Form 表单</strong>
              <span>字段状态与异步校验</span>
            </button>
            <button type="button" onClick={() => navigate('/guide/data-source')}>
              <strong>DataSource</strong>
              <span>远程数据与请求管理</span>
            </button>
          </nav>
        </Panel>
      </div>
      <div className="home-bottom-grid">
        <Panel title="安装与使用" collapsible>
          <CodeBlock code="npm install @gacfox/mica-ui" language="bash" />
          <CodeBlock code={quickStart} title="App.tsx" />
        </Panel>
        <Panel title="核心能力" collapsible>
          <DataList
            data={features}
            rowKey="id"
            renderItem={(feature) => (
              <div className="home-feature">
                <strong>{feature.name}</strong>
                <span>{feature.description}</span>
              </div>
            )}
          />
        </Panel>
      </div>
      <Panel title="开始探索">
        <div className="home-explore">
          <p>
            从左侧文档树选择指南或组件，文档会在新的 Center
            页签中打开。可以切换、关闭页签，编辑中的示例状态会被保留。
          </p>
          <Button onClick={() => navigate('/components/data-grid')}>打开 DataGrid 示例</Button>
          <Button onClick={() => navigate('/examples')}>查看通用页面</Button>
        </div>
      </Panel>
    </div>
  );
}
