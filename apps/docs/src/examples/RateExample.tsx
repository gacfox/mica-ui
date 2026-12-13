import { useState } from 'react';
import { Rate } from '@gacfox/mica-ui';

export default function RateExample() {
  const [value, setValue] = useState(3.5);
  return (
    <Rate
      allowHalf
      value={value}
      onChange={setValue}
      tooltips={['很差', '较差', '一般', '不错', '很好']}
    />
  );
}
