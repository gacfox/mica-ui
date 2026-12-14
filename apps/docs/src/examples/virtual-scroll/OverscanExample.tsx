import { VirtualScroll } from '@gacfox/mica-ui';

const items = Array.from({ length: 100000 }, (_, id) => ({
  id,
  name: `行 #${id + 1}`,
}));

export default function OverscanExample() {
  return (
    <div style={{ display: 'flex', gap: 16, width: '100%' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>overscan=0</div>
        <VirtualScroll
          items={items}
          rowKey="id"
          itemHeight={28}
          height={200}
          overscan={0}
        >
          {(item) => (
            <div
              className="demo-virtual-row"
              style={{
                height: 28,
                display: 'flex',
                alignItems: 'center',
                padding: '0 8px',
                borderBottom: '1px solid var(--mica-border-color)',
              }}
            >
              {item.name}
            </div>
          )}
        </VirtualScroll>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
          overscan=8（推荐）
        </div>
        <VirtualScroll
          items={items}
          rowKey="id"
          itemHeight={28}
          height={200}
          overscan={8}
        >
          {(item) => (
            <div
              className="demo-virtual-row"
              style={{
                height: 28,
                display: 'flex',
                alignItems: 'center',
                padding: '0 8px',
                borderBottom: '1px solid var(--mica-border-color)',
              }}
            >
              {item.name}
            </div>
          )}
        </VirtualScroll>
      </div>
    </div>
  );
}
