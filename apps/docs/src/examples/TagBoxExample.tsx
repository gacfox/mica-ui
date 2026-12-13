import { TagBox } from '@gacfox/mica-ui';

const options = [
  { value: 'react', label: 'React', group: '框架' },
  { value: 'vue', label: 'Vue', group: '框架' },
  { value: 'svelte', label: 'Svelte', group: '框架' },
  { value: 'nodejs', label: 'Node.js', group: '运行时' },
];

export default function TagBoxExample() {
  return (
    <TagBox
      options={options}
      defaultValue={['react']}
      maxTags={2}
      groupField="group"
      placeholder="选择标签"
    />
  );
}
