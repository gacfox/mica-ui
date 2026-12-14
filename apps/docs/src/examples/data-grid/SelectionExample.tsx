import { useState } from 'react';
import { DataGrid, GridColumn, useToast } from '@gacfox/mica-ui';

interface Project {
  id: number;
  name: string;
  owner: string;
  status: string;
}
const rows: Project[] = [
  { id: 1, name: 'Mica UI', owner: 'Ada', status: '进行中' },
  { id: 2, name: 'Docs', owner: 'Grace', status: '已完成' },
  { id: 3, name: 'Data Console', owner: 'Alan', status: '进行中' },
  { id: 4, name: 'Theme Studio', owner: 'Margaret', status: '已完成' },
  { id: 5, name: 'Permission Center', owner: 'Linus', status: '已暂停' },
];

export default function SelectionExample() {
  const toast = useToast();
  const [selectedKeys, setSelectedKeys] = useState<import('react').Key[]>([]);
  return (
    <DataGrid<Project>
      rows={rows}
      rowKey="id"
      selectionMode="multiple"
      selectedKeys={selectedKeys}
      onSelectionChange={(keys) => {
        setSelectedKeys([...keys]);
        toast.info(`选中了 ${keys.length} 行`);
      }}
      rowNumbers
    >
      <GridColumn<Project> field="name" title="项目名称" sortable />
      <GridColumn<Project> field="owner" title="负责人" />
      <GridColumn<Project> field="status" title="状态" />
    </DataGrid>
  );
}
