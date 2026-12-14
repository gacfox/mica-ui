import { useEffect, useState } from 'react';
import { DataGrid, DataSource, GridColumn, type DataQuery, type DataResult } from '@gacfox/mica-ui';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

const allUsers: User[] = Array.from({ length: 86 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
  role: ['管理员', '编辑', '查看者'][i % 3]!,
}));

async function fetchUsers(query: DataQuery): Promise<DataResult<User>> {
  await new Promise((resolve) => setTimeout(resolve, 350));
  const search = String(query.search ?? '').toLowerCase();
  const filtered = search
    ? allUsers.filter(
        (user) =>
          user.name.toLowerCase().includes(search) || user.email.toLowerCase().includes(search),
      )
    : allUsers;
  const start = (query.page - 1) * query.pageSize;
  return {
    rows: filtered.slice(start, start + query.pageSize),
    total: filtered.length,
  };
}

const source = new DataSource<User>({ load: fetchUsers, cacheTime: 10_000 });

export default function RemoteExample() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  useEffect(() => {
    void source.setQuery({ page, pageSize }).catch(() => undefined);
  }, [page, pageSize]);
  return (
    <DataGrid<User>
      dataSource={source}
      rowKey="id"
      filterable
      pagination={{
        page,
        pageSize,
        pageSizeOptions: [5, 10, 20],
        total: source.getSnapshot().total,
        onChange: (nextPage, nextSize) => {
          setPage(nextPage);
          setPageSize(nextSize);
        },
      }}
    >
      <GridColumn<User> field="name" title="姓名" sortable filterable />
      <GridColumn<User> field="email" title="邮箱" sortable filterable />
      <GridColumn<User> field="role" title="角色" />
    </DataGrid>
  );
}
