import { Resizable } from '@gacfox/mica-ui';

export default function ResizableExample() {
  return (
    <Resizable className="demo-resize-box" defaultWidth={300} defaultHeight={150} minWidth={160}>
      从边缘或角落调整尺寸
    </Resizable>
  );
}
