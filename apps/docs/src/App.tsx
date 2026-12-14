import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  ComboBox,
  Dialog,
  FolderIcon,
  HomeIcon,
  Layout,
  LayoutPanel,
  MessagerProvider,
  MicaProvider,
  SearchBox,
  SideMenu,
  TabPanel,
  Tabs,
  ToastProvider,
  builtInThemes,
  type BuiltInThemeName,
  type MicaTheme,
  type ThemeInput,
  type TreeNode,
} from '@gacfox/mica-ui';
import { componentDocs } from './content/componentDocs';
import { navigate, useRoute } from './router';
import HomePage from './pages/HomePage';
import GuidePage from './pages/GuidePage';
import ComponentDocPage, { NotFound } from './pages/ComponentDocPage';
import ThemeLabPage from './pages/ThemeLabPage';
import ExamplesPage from './pages/ExamplesPage';

const guideLinks = [
  ['getting-started', '快速开始'],
  ['controlled', '受控与非受控'],
  ['icons', '图标与 Lucide'],
  ['theming', '主题与定制'],
  ['form', 'Form 表单'],
  ['data-source', 'DataSource 数据管理'],
  ['editable-rows', 'EditableRowsStore 行编辑'],
  ['accessibility', '可访问性与 SSR'],
] as const;

interface WorkspaceTab {
  path: string;
  title: string;
  closable: boolean;
}

const homeTab: WorkspaceTab = { path: '/', title: '首页', closable: false };

function documentTab(path: string): WorkspaceTab {
  if (path === '/') return homeTab;
  if (path === '/themes') return { path, title: '主题实验室', closable: true };
  if (path === '/examples') return { path, title: '通用示例', closable: true };
  if (path.startsWith('/guide/')) {
    const slug = path.split('/').pop();
    const guide = guideLinks.find(([key]) => key === slug);
    return { path, title: guide?.[1] ?? '文档', closable: true };
  }
  if (path.startsWith('/components/')) {
    const doc = componentDocs.find((item) => item.slug === path.split('/').pop());
    return { path, title: doc?.title ?? '页面不存在', closable: true };
  }
  return { path, title: '页面不存在', closable: true };
}

function navigationNodes(): TreeNode[] {
  const categories = [...new Set(componentDocs.map((doc) => doc.category))];
  return [
    { key: '/', label: '工作台首页', icon: <HomeIcon /> },
    {
      key: 'guide',
      label: '指南',
      children: guideLinks.map(([slug, label]) => ({ key: `/guide/${slug}`, label })),
    },
    ...categories.map((category) => ({
      key: `category-${category}`,
      label: category,
      children: componentDocs
        .filter((doc) => doc.category === category)
        .map((doc) => ({ key: `/components/${doc.slug}`, label: doc.title })),
    })),
    {
      key: 'resources',
      label: '资源',
      children: [
        { key: '/themes', label: '主题实验室' },
        { key: '/examples', label: '通用示例' },
      ],
    },
  ];
}

const expandedNavigationKeys = [
  'guide',
  'resources',
  ...[...new Set(componentDocs.map((doc) => doc.category))].map(
    (category) => `category-${category}`,
  ),
];

function SiteNavigation({ path, onNavigate }: { path: string; onNavigate?: () => void }) {
  const [query, setQuery] = useState('');
  const nodes = useMemo(() => {
    if (!query.trim()) return navigationNodes();
    const normalized = query.trim().toLowerCase();
    return [
      {
        key: 'search-results',
        label: '搜索结果',
        children: componentDocs
          .filter((doc) =>
            `${doc.title} ${doc.description} ${doc.slug}`.toLowerCase().includes(normalized),
          )
          .map((doc) => ({ key: `/components/${doc.slug}`, label: doc.title })),
      },
    ];
  }, [query]);
  return (
    <div className="site-navigation">
      <SearchBox value={query} onChange={setQuery} placeholder="搜索组件" aria-label="搜索组件" />
      <SideMenu
        key={query ? 'search-results' : 'all-components'}
        data={nodes}
        selectedKey={path}
        defaultExpandedKeys={query ? ['search-results'] : expandedNavigationKeys}
        onSelect={(key) => {
          if (String(key).startsWith('/')) {
            navigate(String(key));
            onNavigate?.();
          }
        }}
      />
    </div>
  );
}

function DocumentView({
  path,
  onApplyTheme,
}: {
  path: string;
  onApplyTheme: (theme: MicaTheme) => void;
}) {
  if (path === '/') return <HomePage />;
  if (path.startsWith('/guide/'))
    return <GuidePage slug={path.split('/').pop() ?? 'getting-started'} />;
  if (path.startsWith('/components/'))
    return <ComponentDocPage slug={path.split('/').pop() ?? ''} />;
  if (path === '/themes') return <ThemeLabPage onApply={onApplyTheme} />;
  if (path === '/examples') return <ExamplesPage />;
  return <NotFound />;
}

export default function App() {
  const path = useRoute();
  const [theme, setTheme] = useState<ThemeInput>(() => {
    const saved = window.localStorage.getItem('mica-docs-theme') as BuiltInThemeName | null;
    return saved && saved in builtInThemes ? saved : 'classic-blue';
  });
  const [tabs, setTabs] = useState<WorkspaceTab[]>(() => {
    const current = documentTab(path);
    return current.path === '/' ? [homeTab] : [homeTab, current];
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');

  useEffect(() => {
    const current = documentTab(path);
    setTabs((openTabs) =>
      openTabs.some((tab) => tab.path === current.path) ? openTabs : [...openTabs, current],
    );
    document.title = `${current.title} · Mica UI`;
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    window.localStorage.setItem('mica-docs-theme', typeof theme === 'string' ? theme : theme.name);
  }, [theme]);

  function closeTab(key: string) {
    if (key === '/') return;
    const index = tabs.findIndex((tab) => tab.path === key);
    if (index < 0) return;
    const remaining = tabs.filter((tab) => tab.path !== key);
    setTabs(remaining);
    if (path === key) {
      const next = remaining[Math.max(0, index - 1)] ?? homeTab;
      navigate(next.path);
    }
  }

  return (
    <MicaProvider theme={theme} onThemeChange={setTheme} className="site-provider">
      <MessagerProvider>
        <ToastProvider>
          <a className="skip-link" href="#main-content">
            跳到正文
          </a>
          <Layout className="workspace-layout" resizable={false}>
            <LayoutPanel
              region="north"
              size={52}
              border={false}
              bodyClassName="workspace-north__body"
            >
              <header className="site-header">
                <a className="site-logo" href="#/" aria-label="Mica UI 首页">
                  <span className="site-logo__mark">M</span>
                  <strong>Mica UI</strong>
                </a>
                <span className="workspace-north__divider" />
                <span className="workspace-north__caption">经典桌面式 React 组件库</span>
                <div className="site-header__actions">
                  <SearchBox
                    value={headerQuery}
                    onChange={setHeaderQuery}
                    onSearch={(query) => {
                      if (!query.trim()) return;
                      const match = componentDocs.find((doc) =>
                        `${doc.title} ${doc.slug}`.toLowerCase().includes(query.toLowerCase()),
                      );
                      if (match) {
                        navigate(`/components/${match.slug}`);
                        setHeaderQuery('');
                      }
                    }}
                    placeholder="搜索组件…"
                    aria-label="全站搜索"
                  />
                  <ComboBox
                    aria-label="官网主题"
                    value={typeof theme === 'string' ? theme : theme.name}
                    filterable={false}
                    options={(Object.keys(builtInThemes) as BuiltInThemeName[]).map((name) => ({
                      value: name,
                      label:
                        name === 'classic-blue'
                          ? '经典蓝'
                          : name === 'slate-gray'
                            ? '石板灰'
                            : '墨黑',
                    }))}
                    onChange={(value) => {
                      if (typeof value === 'string' && value in builtInThemes)
                        setTheme(value as BuiltInThemeName);
                    }}
                  />
                  <Button
                    className="site-mobile-trigger"
                    variant="text"
                    onClick={() => setMobileOpen(true)}
                  >
                    菜单
                  </Button>
                  <span className="workspace-version">v0.1.0</span>
                </div>
              </header>
            </LayoutPanel>

            <LayoutPanel
              region="west"
              size={252}
              title="文档导航"
              icon={<FolderIcon />}
              className="workspace-west"
              bodyClassName="workspace-west__body"
            >
              <SiteNavigation path={path} />
            </LayoutPanel>

            <LayoutPanel
              region="center"
              id="main-content"
              border={false}
              className="workspace-center"
              bodyClassName="workspace-center__body"
            >
              <Tabs
                className="workspace-tabs"
                activeKey={path}
                onChange={navigate}
                onClose={closeTab}
                keepAlive
              >
                {tabs.map((tab) => (
                  <TabPanel
                    key={tab.path}
                    tabKey={tab.path}
                    title={tab.title}
                    closable={tab.closable}
                    className="workspace-document"
                  >
                    <DocumentView path={tab.path} onApplyTheme={setTheme} />
                  </TabPanel>
                ))}
              </Tabs>
            </LayoutPanel>

            <LayoutPanel region="south" size={28} border={false} bodyClassName="workspace-status">
              <span>
                <i className="workspace-status__dot" />
                就绪
              </span>
              <span className="workspace-status__path">
                {path === '/' ? '工作台首页' : documentTab(path).title}
                <code>{path}</code>
              </span>
              <span>{tabs.length - 1} 个文档页签</span>
              <span>{typeof theme === 'string' ? theme : theme.name}</span>
            </LayoutPanel>
          </Layout>

          <Dialog open={mobileOpen} onOpenChange={setMobileOpen} title="文档导航" width={360}>
            <SiteNavigation path={path} onNavigate={() => setMobileOpen(false)} />
          </Dialog>
        </ToastProvider>
      </MessagerProvider>
    </MicaProvider>
  );
}
