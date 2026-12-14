import { useState } from 'react';
import {
  Button,
  Window,
  WindowTaskbar,
  WindowTaskbarProvider,
  type WindowState,
} from '@gacfox/mica-ui';

export default function WindowTaskbarExample() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<WindowState>('normal');
  return (
    <WindowTaskbarProvider>
      <div style={{ height: 240, position: 'relative' }}>
        <Button
          variant="primary"
          onClick={() => {
            setOpen(true);
            setState('normal');
          }}
        >
          打开可最小化窗口
        </Button>
        <Window
          open={open}
          onOpenChange={setOpen}
          title="可最小化窗口"
          defaultSize={{ width: 360, height: 200 }}
          windowState={state}
          onWindowStateChange={setState}
        >
          <p>点击标题栏的最小化按钮，窗口会注册到下方任务栏。</p>
          <p>点击任务栏条目可还原窗口。</p>
        </Window>
        <WindowTaskbar position="bottom" />
      </div>
    </WindowTaskbarProvider>
  );
}
