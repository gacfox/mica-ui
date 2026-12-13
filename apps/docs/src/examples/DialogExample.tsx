import { useState } from 'react';
import { Button, Dialog } from '@gacfox/mica-ui';

export default function DialogExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>打开对话框</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="编辑资料"
        footer={
          <Button variant="primary" onClick={() => setOpen(false)}>
            完成
          </Button>
        }
      >
        <p>按 Escape 关闭，关闭后焦点返回触发按钮。</p>
      </Dialog>
    </>
  );
}
