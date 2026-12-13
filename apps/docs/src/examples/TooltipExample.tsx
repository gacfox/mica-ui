import { Button, Tooltip } from '@gacfox/mica-ui';

export default function TooltipExample() {
  return (
    <Tooltip content="延迟显示，并跟随鼠标移动" showDelay={150} trackMouse>
      <Button>悬停或聚焦</Button>
    </Tooltip>
  );
}
