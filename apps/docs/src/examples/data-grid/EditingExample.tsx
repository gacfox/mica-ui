import { Button, DataGrid, GridColumn, useEditableRows, useToast } from '@gacfox/mica-ui';

interface Task {
  id: number;
  title: string;
  priority: string;
  status: string;
}
const initialRows: Task[] = [
  { id: 1, title: '搭建开发环境', priority: '高', status: '已完成' },
  { id: 2, title: '实现用户认证', priority: '高', status: '进行中' },
  { id: 3, title: '编写单元测试', priority: '中', status: '未开始' },
];

export default function EditingExample() {
  const toast = useToast();
  const { store, snapshot } = useEditableRows<Task>('id', initialRows);
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <DataGrid<Task>
        rows={snapshot.rows}
        rowKey="id"
        editMode="cell"
        editableRows={store}
        rowNumbers
        onCellEdit={({ row, field, value }) => {
          store.updateRow(row.id, { [field]: value } as Partial<Task>);
        }}
      >
        <GridColumn<Task> field="title" title="任务" editable sortable />
        <GridColumn<Task> field="priority" title="优先级" editable />
        <GridColumn<Task> field="status" title="状态" />
      </DataGrid>
      <div className="demo-inline">
        <Button
          size="small"
          variant="primary"
          onClick={() => {
            store.acceptChanges();
            toast.success(`已确认 ${snapshot.changes.updated.length} 项变更`);
          }}
        >
          确认修改
        </Button>
        <Button
          size="small"
          variant="text"
          onClick={() => {
            store.rejectChanges();
            toast.info('已撤销所有修改');
          }}
        >
          撤销
        </Button>
        <span style={{ fontSize: 12, color: '#999' }}>
          待提交变更：{snapshot.changes.updated.length} 项
        </span>
      </div>
    </div>
  );
}
