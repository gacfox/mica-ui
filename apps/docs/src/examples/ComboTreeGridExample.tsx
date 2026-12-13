import { ComboTreeGrid, GridColumn } from '@gacfox/mica-ui';

const rows = [
  {
    id: 1,
    name: '华东大区',
    manager: 'Ada',
    children: [
      { id: 2, name: '上海团队', manager: 'Grace' },
      { id: 3, name: '杭州团队', manager: 'Linus' },
    ],
  },
  { id: 4, name: '华北大区', manager: 'Margaret' },
];

export default function ComboTreeGridExample() {
  return (
    <ComboTreeGrid
      rows={rows}
      rowKey="id"
      treeField="name"
      displayField="name"
      multiple
      filterable
      defaultExpandedKeys={[1]}
      placeholder="选择组织"
    >
      <GridColumn field="name" title="组织" />
      <GridColumn field="manager" title="负责人" />
    </ComboTreeGrid>
  );
}
