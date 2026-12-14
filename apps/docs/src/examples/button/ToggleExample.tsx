import { useState } from 'react';
import { Button, ButtonGroup, useToast } from '@gacfox/mica-ui';

export default function ToggleExample() {
  const toast = useToast();
  const [selected, setSelected] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>切换（toggle）</div>
        <Button
          toggle
          selected={selected}
          onSelectedChange={setSelected}
          onClick={() => toast.info(selected ? '取消选中' : '已选中')}
        >
          点击切换
        </Button>
        <span style={{ marginLeft: 8, fontSize: 12, color: '#999' }}>
          状态：{selected ? '选中' : '未选中'}
        </span>
      </div>
      <div>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>禁用状态</div>
        <ButtonGroup>
          <Button disabled>禁用按钮</Button>
          <Button variant="primary" disabled>
            禁用主要
          </Button>
        </ButtonGroup>
      </div>
      <div>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>通栏（block）</div>
        <Button block variant="primary" onClick={() => setCount((v) => v + 1)}>
          点击计数：{count}
        </Button>
      </div>
    </div>
  );
}
