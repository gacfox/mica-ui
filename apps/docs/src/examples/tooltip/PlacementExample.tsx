import { useState } from 'react';
import { Button, Tooltip } from '@gacfox/mica-ui';

export default function PlacementExample() {
  const [controlledOpen, setControlledOpen] = useState(false);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Tooltip content="上方提示（默认）" position="top">
        <Button>上方</Button>
      </Tooltip>
      <Tooltip content="下方提示" position="bottom">
        <Button>下方</Button>
      </Tooltip>
      <Tooltip content="左侧提示" position="left">
        <Button>左侧</Button>
      </Tooltip>
      <Tooltip content="右侧提示" position="right">
        <Button>右侧</Button>
      </Tooltip>
      <Tooltip
        content="鼠标跟随模式"
        trackMouse
        showDelay={200}
        hideDelay={100}
      >
        <Button>跟随</Button>
      </Tooltip>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <Tooltip
          content="受控显隐"
          open={controlledOpen}
          onOpenChange={setControlledOpen}
        >
          <Button onClick={() => setControlledOpen(!controlledOpen)}>
            {controlledOpen ? '隐藏' : '显示'}
          </Button>
        </Tooltip>
      </div>
    </div>
  );
}
