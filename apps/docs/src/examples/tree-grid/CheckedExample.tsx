import { useState } from 'react';
import { GridColumn, TreeGrid } from '@gacfox/mica-ui';

interface Org {
  id: number;
  name: string;
  manager: string;
  children?: Org[];
}

const initialRows: Org[] = [
  {
    id: 1,
    name: '研发部',
    manager: '张总',
    children: [
      { id: 2, name: '前端组', manager: '李工' },
      { id: 3, name: '后端组', manager: '王工' },
    ],
  },
  { id: 4, name: '产品部', manager: '赵总' },
  { id: 5, name: '设计部', manager: '孙总' },
];

export default function CheckedExample() {
  const [checkedKeys, setCheckedKeys] = useState<import('react').Key[]>([2, 4]);
  return (
    <div style={{ display: 'grid', gap: 8, width: '100%' }}>
      <TreeGrid<Org>
        rows={initialRows}
        rowKey="id"
        treeField="name"
        defaultExpandedKeys={[1]}
        checkbox
        cascadeCheck
        checkedKeys={checkedKeys}
        onCheckedKeysChange={(keys) => setCheckedKeys(keys)}
        localSort
        rowNumbers
      >
        <GridColumn<Org> field="name" title="部门名称" sortable />
        <GridColumn<Org> field="manager" title="负责人" />
      </TreeGrid>
      <div style={{ fontSize: 12, color: '#999' }}>
        已勾选 {checkedKeys.length} 行：{checkedKeys.join(', ')}
      </div>
    </div>
  );
}
