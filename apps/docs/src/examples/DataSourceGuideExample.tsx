import { useEffect, useState, useSyncExternalStore } from 'react';
import { Button, DataGrid, DataSource, GridColumn, SearchBox } from '@gacfox/mica-ui';

interface Project {
  id: number;
  name: string;
  status: string;
}

const allProjects: Project[] = Array.from({ length: 42 }, (_, index) => ({
  id: index + 1,
  name: `项目 ${index + 1}`,
  status: index % 2 === 0 ? '进行中' : '已完成',
}));

const source = new DataSource<Project>({
  initialQuery: { page: 1, pageSize: 5 },
  cacheTime: 30_000,
  retries: 1,
  load: async (query) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const keyword = String(query.search ?? '');
    const filtered = allProjects.filter((item) => item.name.includes(keyword));
    const start = (query.page - 1) * query.pageSize;
    return { rows: filtered.slice(start, start + query.pageSize), total: filtered.length };
  },
});

export default function DataSourceGuideExample() {
  const snapshot = useSyncExternalStore(source.subscribe, source.getSnapshot, source.getSnapshot);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  useEffect(() => {
    void source.setQuery({ page, pageSize }).catch(() => undefined);
  }, [page, pageSize]);

  return (
    <div style={{ display: 'grid', gap: 8, width: '100%' }}>
      <div className="demo-inline">
        <SearchBox
          placeholder="搜索项目并远程过滤"
          onSearch={(value) => {
            void source.setQuery({ search: value });
          }}
        />
        <Button size="small" onClick={() => void source.refresh()}>
          强制刷新（跳过缓存）
        </Button>
      </div>
      <DataGrid<Project>
        dataSource={source}
        rowKey="id"
        pagination={{
          page,
          pageSize,
          total: snapshot.total,
          pageSizeOptions: [5, 10],
          onChange: (nextPage, nextSize) => {
            setPage(nextPage);
            setPageSize(nextSize);
          },
        }}
      >
        <GridColumn<Project> field="id" title="ID" width={60} />
        <GridColumn<Project> field="name" title="项目名称" />
        <GridColumn<Project> field="status" title="状态" />
      </DataGrid>
      <pre style={{ margin: 0, padding: 8, fontSize: 12, background: '#f5f5f5' }}>
        {JSON.stringify(
          {
            query: snapshot.query,
            loading: snapshot.loading,
            total: snapshot.total,
            loadedAt: snapshot.loadedAt ? new Date(snapshot.loadedAt).toLocaleTimeString() : null,
          },
          null,
          2,
        )}
      </pre>
    </div>
  );
}
