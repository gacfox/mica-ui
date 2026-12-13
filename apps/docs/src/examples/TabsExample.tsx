import { useState } from 'react';
import { Button, TabPanel, Tabs, useToast } from '@gacfox/mica-ui';

const initialTabs = [
  { key: 'home', title: '首页', pinned: true },
  { key: 'basic', title: '基础信息', pinned: false },
  { key: 'advanced', title: '高级设置', pinned: false },
];

export default function TabsExample() {
  const toast = useToast();
  const [tabs, setTabs] = useState(initialTabs);
  const [active, setActive] = useState('home');
  return (
    <Tabs
      activeKey={active}
      onChange={setActive}
      scrollable
      tools={
        <Button size="small" onClick={() => toast.info('刷新当前页签')}>
          刷新
        </Button>
      }
      onBeforeClose={() => Promise.resolve(true)}
      onClose={(key) => {
        const index = tabs.findIndex((tab) => tab.key === key);
        const next = tabs.filter((tab) => tab.key !== key);
        setTabs(next);
        if (active === key) setActive(next[Math.max(0, index - 1)]?.key ?? 'home');
      }}
      onTabContextMenu={(event, key) => {
        event.preventDefault();
        toast.info(`右键：${key}`);
      }}
    >
      {tabs.map((tab) => (
        <TabPanel key={tab.key} tabKey={tab.key} title={tab.title} closable={!tab.pinned}>
          {tab.title} 内容
        </TabPanel>
      ))}
    </Tabs>
  );
}
