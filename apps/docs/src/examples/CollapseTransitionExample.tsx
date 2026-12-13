import { useState } from 'react';
import { Button, CollapseTransition, Panel } from '@gacfox/mica-ui';

export default function CollapseTransitionExample() {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <Button onClick={() => setOpen(!open)}>{open ? '折叠内容' : '展开内容'}</Button>
      <CollapseTransition open={open}>
        <Panel title="可动画区域">折叠时平滑过渡高度，内容保持可访问。</Panel>
      </CollapseTransition>
    </div>
  );
}
