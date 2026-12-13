import { ComboTree } from '@gacfox/mica-ui';

const nodes = [
  {
    key: 'guide',
    label: '指南',
    children: [
      { key: 'start', label: '快速开始' },
      { key: 'theme', label: '主题' },
    ],
  },
  {
    key: 'components',
    label: '组件',
    children: [
      { key: 'tree', label: 'Tree' },
      { key: 'grid', label: 'DataGrid' },
    ],
  },
];

export default function ComboTreeExample() {
  return (
    <ComboTree
      data={nodes}
      defaultExpandedKeys={['guide']}
      multiple
      filterable
      checkbox
      cascadeCheck
      placeholder="选择多个节点"
    />
  );
}
