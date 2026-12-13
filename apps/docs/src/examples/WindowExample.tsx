import { useState } from 'react';
import {
  Button,
  ButtonGroup,
  TextBox,
  Window,
  WindowTaskbar,
  WindowTaskbarProvider,
  type WindowState,
} from '@gacfox/mica-ui';

export default function WindowExample() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<WindowState>('normal');
  return (
    <WindowTaskbarProvider>
      <div style={{ height: 260 }}>
        <ButtonGroup>
          <Button variant="primary" onClick={() => setOpen(true)}>
            打开 Window
          </Button>
          <Button onClick={() => setState('normal')}>全部还原</Button>
        </ButtonGroup>
        <Window
          open={open}
          onOpenChange={setOpen}
          title="属性检查器"
          centered
          defaultSize={{ width: 460, height: 280 }}
          minWidth={300}
          minHeight={200}
          windowState={state}
          onWindowStateChange={setState}
          footer={<span>居中、拖动、缩放、最小化和任务栏还原</span>}
        >
          <p>最小化后可从底部任务栏恢复这个窗口。</p>
          <TextBox aria-label="窗口输入框" placeholder="最小化后保留输入内容" />
        </Window>
        <WindowTaskbar />
      </div>
    </WindowTaskbarProvider>
  );
}
