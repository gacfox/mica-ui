import { useState } from 'react';
import { Button, DataGrid, GridColumn, useEditableRows, useToast } from '@gacfox/mica-ui';

interface Task {
  id: number;
  name: string;
  owner: string;
}

const initialTasks: Task[] = [
  { id: 1, name: '设计评审', owner: 'Ada' },
  { id: 2, name: '接口联调', owner: 'Grace' },
  { id: 3, name: '回归测试', owner: 'Alan' },
];

export default function EditableRowsGuideExample() {
  const toast = useToast();
  const { store, snapshot } = useEditableRows<Task>('id', initialTasks);
  const [nextId, setNextId] = useState(4);
  const { inserted, updated, deleted } = snapshot.changes;

  return (
    <div style={{ display: 'grid', gap: 8, width: '100%' }}>
      <div className="demo-inline">
        <Button
          size="small"
          onClick={() => {
            store.appendRow({ id: nextId, name: `新任务 ${nextId}`, owner: '' });
            setNextId((id) => id + 1);
          }}
        >
          新增行
        </Button>
        <Button
          size="small"
          variant="danger"
          onClick={() => store.deleteRow(snapshot.rows[0]?.id ?? 0)}
          disabled={!snapshot.rows.length}
        >
          删除首行
        </Button>
        <Button
          size="small"
          variant="primary"
          onClick={() => {
            store.acceptChanges();
            toast.success(
              `已提交：新增 ${inserted.length} / 修改 ${updated.length} / 删除 ${deleted.length}`,
            );
          }}
        >
          提交变更
        </Button>
        <Button size="small" variant="text" onClick={() => store.rejectChanges()}>
          撤销全部
        </Button>
      </div>
      <DataGrid<Task>
        rows={snapshot.rows}
        editableRows={store}
        rowKey="id"
        editMode="cell"
        onCellEdit={({ row, field, value }) => {
          store.updateRow(row.id, { [field]: value } as Partial<Task>);
        }}
      >
        <GridColumn<Task> field="id" title="ID" width={60} />
        <GridColumn<Task> field="name" title="任务名称" editable />
        <GridColumn<Task> field="owner" title="负责人" editable />
      </DataGrid>
      <pre style={{ margin: 0, padding: 8, fontSize: 12, background: '#f5f5f5' }}>
        {JSON.stringify(snapshot.changes, null, 2)}
      </pre>
    </div>
  );
}
