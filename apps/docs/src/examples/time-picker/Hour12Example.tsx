import { TimePicker } from '@gacfox/mica-ui';

export default function Hour12Example() {
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 320 }}>
      <TimePicker defaultValue="14:30:00" showSeconds placeholder="24 小时制" />
      <TimePicker
        defaultValue="14:30:00"
        hour12
        showSeconds
        placeholder="12 小时制"
      />
      <TimePicker
        defaultValue="09:00:00"
        showSeconds={false}
        placeholder="仅时和分"
      />
    </div>
  );
}
