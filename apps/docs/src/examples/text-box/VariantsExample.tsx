import { SearchIcon, TextBox } from '@gacfox/mica-ui';

export default function VariantsExample() {
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 520 }}>
      <TextBox icon={<SearchIcon />} placeholder="带前置图标" />
      <TextBox addonBefore="https://" addonAfter=".com" placeholder="域名" />
      <TextBox addonBefore="￥" addonAfter="元" placeholder="金额" />
      <div className="demo-inline">
        <TextBox size="small" placeholder="small" />
        <TextBox size="middle" placeholder="middle" />
        <TextBox size="large" placeholder="large" />
      </div>
    </div>
  );
}
