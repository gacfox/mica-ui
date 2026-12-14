import { useState } from 'react';
import { Button, Drawer } from '@gacfox/mica-ui';

type Placement = 'left' | 'right' | 'top' | 'bottom';

export default function PlacementExample() {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<Placement>('right');
  const [modal, setModal] = useState(true);

  function show(pos: Placement) {
    setPlacement(pos);
    setOpen(true);
  }

  return (
    <>
      <div style={{ display: 'grid', gap: 8 }}>
        <div className="demo-inline">
          {(['left', 'right', 'top', 'bottom'] as const).map((pos) => (
            <Button key={pos} onClick={() => show(pos)}>
              {pos === 'left' ? '左侧' : pos === 'right' ? '右侧' : pos === 'top' ? '顶部' : '底部'}
            </Button>
          ))}
        </div>
        <div className="demo-inline">
          <Button size="small" variant="text" onClick={() => setModal(!modal)}>
            遮罩：{modal ? '开启' : '关闭'}
          </Button>
        </div>
      </div>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title="抽屉标题"
        placement={placement}
        width={placement === 'top' || placement === 'bottom' ? 200 : 320}
        modal={modal}
        closeOnMaskClick={modal}
      >
        <p>按 Escape 或点击遮罩区域关闭（遮罩开启时）。</p>
        <p>方向：{placement}</p>
      </Drawer>
    </>
  );
}
