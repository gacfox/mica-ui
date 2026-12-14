import { NumberBox } from '@gacfox/mica-ui';

export default function FormatExample() {
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 320 }}>
      <NumberBox prefix="¥" precision={2} step={0.5} defaultValue={100} placeholder="金额" />
      <NumberBox suffix="km" step={10} min={0} max={1000} defaultValue={25} placeholder="距离" />
      <NumberBox
        defaultValue={1234567}
        groupSeparator=","
        formatter={(v) => (v == null ? '' : `$${v.toLocaleString()}`)}
        parser={(text) => {
          const num = Number(text.replace(/[^0-9.-]/g, ''));
          return Number.isFinite(num) ? num : null;
        }}
        placeholder="自定义格式化"
      />
      <NumberBox editable={false} defaultValue={42} />
    </div>
  );
}
