import { VirtualScroll } from '@gacfox/mica-ui';

const items = Array.from({ length: 1000 }, (_, id) => ({ id, name: `第 ${id + 1} 行` }));

export default function VirtualScrollExample() {
  return (
    <VirtualScroll items={items} rowKey="id" itemHeight={28} height={180}>
      {(item) => <div className="demo-virtual-row">{item.name}</div>}
    </VirtualScroll>
  );
}
