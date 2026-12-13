import { NumberBox } from '@gacfox/mica-ui';

export default function NumberBoxExample() {
  return (
    <NumberBox
      defaultValue={1234.5}
      min={0}
      max={10000}
      step={0.5}
      precision={2}
      prefix="¥"
      groupSeparator=","
    />
  );
}
