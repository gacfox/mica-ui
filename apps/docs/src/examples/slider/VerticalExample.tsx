import { useState } from 'react';
import { Slider } from '@gacfox/mica-ui';

export default function VerticalExample() {
  const [value, setValue] = useState(60);
  const [range, setRange] = useState<[number, number]>([20, 70]);
  return (
    <div
      style={{
        display: 'flex',
        gap: 24,
        alignItems: 'center',
        width: '100%',
        minHeight: 160,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <Slider vertical value={value} onChange={(v) => setValue(v as number)} showValue ticks />
        <span style={{ fontSize: 12, color: '#999' }}>纵向</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <Slider
          vertical
          range
          value={range}
          onChange={(v) => setRange(v as [number, number])}
          showValue
        />
        <span style={{ fontSize: 12, color: '#999' }}>范围</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <Slider value={value} onChange={(v) => setValue(v as number)} ticks={5} />
        <span style={{ fontSize: 12, color: '#999' }}>刻度</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <Slider disabled defaultValue={40} />
        <span style={{ fontSize: 12, color: '#999' }}>禁用</span>
      </div>
    </div>
  );
}
