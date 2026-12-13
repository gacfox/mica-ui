import { useState } from 'react';
import { TextBox, Tree, type TreeNode } from '@gacfox/mica-ui';

const initialNodes: TreeNode[] = [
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

export default function TreeExample() {
  const [data, setData] = useState(initialNodes);
  const [filter, setFilter] = useState('');
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <TextBox
        bindToForm={false}
        value={filter}
        onChange={setFilter}
        placeholder="搜索节点"
        aria-label="搜索节点"
      />
      <Tree
        data={data}
        filterText={filter}
        defaultExpandedKeys={['guide']}
        defaultSelectedKey="start"
        checkbox
        cascadeCheck
        editable
        draggable
        onDataChange={setData}
      />
    </div>
  );
}
