import { Button, ButtonGroup } from '@gacfox/mica-ui';

export default function ButtonGroupExample() {
  return (
    <ButtonGroup>
      <Button>左</Button>
      <Button selected toggle>
        中
      </Button>
      <Button>右</Button>
    </ButtonGroup>
  );
}
