import { useState } from 'react';
import { TextBox } from '@gacfox/mica-ui';

export default function StatesExample() {
  const [value, setValue] = useState('受控内容');
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 520 }}>
      <TextBox value={value} onChange={setValue} clearable placeholder="受控且可清空" />
      <TextBox invalid defaultValue="格式不正确的值" />
      <TextBox disabled defaultValue="禁用状态" />
      <TextBox readOnly defaultValue="只读状态" />
      <TextBox defaultValue="不绑定 Form 的输入" bindToForm={false} />
    </div>
  );
}
