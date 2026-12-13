import { Button, ButtonGroup } from '@gacfox/mica-ui';

export default function ButtonExample() {
  return (
    <ButtonGroup>
      <Button>默认</Button>
      <Button variant="primary">主要</Button>
      <Button loading>加载</Button>
      <Button href="#/components/button" variant="text">
        链接按钮
      </Button>
    </ButtonGroup>
  );
}
