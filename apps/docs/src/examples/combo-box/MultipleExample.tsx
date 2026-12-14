import { useState } from 'react';
import { ComboBox, type ComboValue } from '@gacfox/mica-ui';

const options = [
  { value: 'read', label: '读取', group: '基础权限' },
  { value: 'write', label: '编辑', group: '基础权限' },
  { value: 'delete', label: '删除', group: '基础权限' },
  { value: 'audit', label: '审计', group: '高级权限' },
  { value: 'admin', label: '管理员', group: '高级权限' },
];

export default function MultipleExample() {
  const [value, setValue] = useState<ComboValue[]>(['read', 'write']);
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 420 }}>
      <ComboBox
        multiple
        options={options}
        groupField="group"
        groupPosition="sticky"
        value={value}
        onChange={(next) => setValue((next as ComboValue[]) ?? [])}
        maxSelectedLabels={2}
        placeholder="选择权限"
      />
      <ComboBox
        multiple
        filterable
        options={options}
        defaultValue={['audit']}
        limitToList
        placeholder="过滤并限制为列表值"
      />
    </div>
  );
}
