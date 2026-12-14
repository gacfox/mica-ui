import { Slider } from '@gacfox/mica-ui';

export default function SliderExample() {
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <Slider range defaultValue={[25, 75]} ticks={4} showValue />
      <Slider defaultValue={40} showValue ticks />
      <Slider
        defaultValue={50}
        showValue
        ticks={[
          { value: 0, label: '低' },
          { value: 50, label: '中' },
          { value: 100, label: '高' },
        ]}
      />
    </div>
  );
}
