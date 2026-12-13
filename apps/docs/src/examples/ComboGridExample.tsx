import { ComboGrid, GridColumn } from '@gacfox/mica-ui';

const rows = [
  { id: 1, name: 'Mica UI', owner: 'Ada', status: '进行中' },
  { id: 2, name: 'Docs', owner: 'Grace', status: '已完成' },
  { id: 3, name: 'Components', owner: 'Linus', status: '已完成' },
];

export default function ComboGridExample() {
  return (
    <ComboGrid
      rows={rows}
      rowKey="id"
      displayField="name"
      multiple
      filterable
      maxSelectedLabels={2}
      placeholder="选择项目"
    >
      <GridColumn field="name" title="名称" />
      <GridColumn field="owner" title="负责人" />
      <GridColumn field="status" title="状态" />
    </ComboGrid>
  );
}
