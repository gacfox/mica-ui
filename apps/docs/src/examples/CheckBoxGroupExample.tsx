import { CheckBoxGroup } from '@gacfox/mica-ui';

export default function CheckBoxGroupExample() {
  return (
    <CheckBoxGroup
      defaultValue={['read']}
      options={[
        { value: 'read', label: '读取' },
        { value: 'write', label: '编辑' },
        { value: 'delete', label: '删除' },
        { value: 'admin', label: '管理员', disabled: true },
      ]}
    />
  );
}
