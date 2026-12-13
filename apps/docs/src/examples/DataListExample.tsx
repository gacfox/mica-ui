import { DataList } from '@gacfox/mica-ui';

const rows = [
  { id: 1, name: 'Mica UI', owner: 'Ada', status: '进行中' },
  { id: 2, name: 'Docs', owner: 'Grace', status: '已完成' },
  { id: 3, name: 'Workbench', owner: 'Linus', status: '进行中' },
];

export default function DataListExample() {
  return (
    <DataList
      data={rows}
      rowKey="id"
      groupField="status"
      groupCollapsible
      checkbox
      selectionMode="single"
      renderItem={(row) => (
        <span>
          <strong>{row.name}</strong> · {row.owner}
        </span>
      )}
    />
  );
}
