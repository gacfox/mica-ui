import { useState } from 'react';
import { GridColumn, TreeGrid } from '@gacfox/mica-ui';

interface TreeGridRowData {
  id: number;
  name: string;
  role: string;
  hasChildren?: boolean;
  children?: TreeGridRowData[];
}

export default function TreeGridExample() {
  const [rows, setRows] = useState<TreeGridRowData[]>([
    {
      id: 1,
      name: '研发部',
      role: '部门',
      children: [
        { id: 2, name: '前端组', role: '团队' },
        { id: 3, name: '平台组', role: '团队' },
      ],
    },
    { id: 4, name: '设计部', role: '部门', hasChildren: true },
  ]);
  return (
    <TreeGrid
      rows={rows}
      rowKey="id"
      treeField="name"
      defaultExpandedKeys={[1]}
      checkbox
      cascadeCheck
      draggable
      onDataChange={setRows}
      loadChildren={async () => [{ id: 5, name: '视觉组', role: '团队' }]}
    >
      <GridColumn<TreeGridRowData> field="name" title="名称" />
      <GridColumn<TreeGridRowData> field="role" title="类型" />
    </TreeGrid>
  );
}
