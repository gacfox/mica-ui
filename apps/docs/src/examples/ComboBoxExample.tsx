import { ComboBox } from '@gacfox/mica-ui';

const options = [
  { value: 'react', label: 'React', group: '框架' },
  { value: 'vue', label: 'Vue', group: '框架' },
  { value: 'svelte', label: 'Svelte', group: '框架' },
  { value: 'nodejs', label: 'Node.js', group: '运行时' },
];

export default function ComboBoxExample() {
  return (
    <ComboBox
      options={options}
      groupField="group"
      groupPosition="sticky"
      placeholder="选择技术栈"
      clearable
    />
  );
}
