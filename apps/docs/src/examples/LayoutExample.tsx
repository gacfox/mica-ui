import { Layout, LayoutPanel } from '@gacfox/mica-ui';

export default function LayoutExample() {
  return (
    <Layout style={{ height: 260 }}>
      <LayoutPanel region="north" title="North" size={36} />
      <LayoutPanel
        region="west"
        title="Navigation"
        size={150}
        minSize={90}
        maxSize={280}
        collapsible
        collapsedSize={30}
      >
        West 可以拖拽、折叠和键盘调整。
      </LayoutPanel>
      <LayoutPanel region="center" title="Workspace">
        Center 自动占用剩余空间。
      </LayoutPanel>
      <LayoutPanel region="east" title="Inspector" size={150} collapsible>
        Inspector
      </LayoutPanel>
      <LayoutPanel region="south" title="Output" size={36} />
    </Layout>
  );
}
