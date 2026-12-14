import { DateBox } from '@gacfox/mica-ui';

export default function FormatExample() {
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 320 }}>
      <DateBox placeholder="选择日期" />
      <DateBox
        defaultValue={new Date()}
        showTime
        showSeconds
        placeholder="日期和时间"
      />
      <DateBox
        placeholder="限今日之前"
        max={new Date()}
        format={(date) => `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`}
        parse={(text) => {
          const match = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(text.trim());
          if (!match) return null;
          return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
        }}
      />
    </div>
  );
}
