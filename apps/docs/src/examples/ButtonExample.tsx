import { Button } from '@gacfox/mica-ui';

export default function ButtonExample() {
  return (
    <div className="demo-inline">
      <Button>默认</Button>
      <Button variant="primary">主要</Button>
      <Button loading>加载</Button>
    </div>
  );
}
