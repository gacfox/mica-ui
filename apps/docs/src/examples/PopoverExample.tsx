import { useRef, useState } from 'react';
import { Button, Panel, Popover } from '@gacfox/mica-ui';

export default function PopoverExample() {
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button ref={anchorRef} onClick={() => setOpen(!open)}>
        打开 Popover
      </Button>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={anchorRef} matchWidth>
        <Panel title="自定义浮层">支持锚点定位、外部点击关闭和自动翻转。</Panel>
      </Popover>
    </>
  );
}
