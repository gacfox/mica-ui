import { DataGrid, GridColumn, GridColumnGroup } from '@gacfox/mica-ui';

const rows = [
  { id: 1, name: 'Mica UI', owner: 'Ada', status: '进行中' },
  { id: 2, name: 'Docs', owner: 'Grace', status: '已完成' },
];

export default function DataGridExample() {
  return (
    <DataGrid
      rows={rows}
      rowKey="id"
      rowNumbers
      filterable
      columnSettings
      selectionMode="multiple"
      editMode="cell"
      renderDetail={(row) => (
        <span>
          {row.name} 的负责人：{row.owner}
        </span>
      )}
      footerRows={[{ owner: '合计', status: `${rows.length} 项` }]}
    >
      <GridColumnGroup title="项目">
        <GridColumn field="name" title="名称" editable sortable resizable />
        <GridColumn field="owner" title="负责人" />
      </GridColumnGroup>
      <GridColumn field="status" title="状态" />
    </DataGrid>
  );
}
