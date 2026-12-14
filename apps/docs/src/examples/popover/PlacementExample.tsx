import { useRef, useState } from 'react';
import { Button, Popover, type PopoverPlacement } from '@gacfox/mica-ui';

const placements: PopoverPlacement[] = [
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
  'left-start',
  'right-start',
];

export default function PlacementExample() {
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<PopoverPlacement>('bottom-start');
  const [matchWidth, setMatchWidth] = useState(false);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
      <Button ref={anchorRef} onClick={() => setOpen(!open)}>
        打开浮层（{placement}）
      </Button>
      <select
        value={placement}
        onChange={(e) => setPlacement(e.target.value as PopoverPlacement)}
        style={{ fontSize: 12, padding: '2px 4px' }}
        aria-label="选择方位"
      >
        {placements.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
        <input type="checkbox" checked={matchWidth} onChange={() => setMatchWidth(!matchWidth)} />
        匹配锚点宽度
      </label>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={anchorRef}
        placement={placement}
        matchWidth={matchWidth}
      >
        <div style={{ padding: 12, minWidth: 180 }}>
          placement="{placement}"
          <br />
          autoFlip 开启时空间不足会自动翻转
        </div>
      </Popover>
    </div>
  );
}
