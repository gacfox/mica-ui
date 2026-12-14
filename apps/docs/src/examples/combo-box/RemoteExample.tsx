import { DataSource, ComboBox, type ComboOption } from '@gacfox/mica-ui';

const cities = [
  { value: 'sh', label: '上海' },
  { value: 'bj', label: '北京' },
  { value: 'gz', label: '广州' },
  { value: 'sz', label: '深圳' },
  { value: 'hz', label: '杭州' },
  { value: 'cd', label: '成都' },
];

const source = new DataSource<ComboOption>({
  load: async (query) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const search = String(query.search ?? '');
    const rows = search ? cities.filter((city) => city.label.includes(search)) : cities;
    return { rows, total: rows.length };
  },
});

export default function RemoteExample() {
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 420 }}>
      <ComboBox
        dataSource={source}
        searchDelay={200}
        filterable
        placeholder="输入关键字远程搜索城市"
        notFoundContent="没有匹配的城市"
      />
      <ComboBox
        options={cities}
        filterable
        renderOption={(option, selected) => (
          <span>
            {selected ? '✓ ' : ''}
            {option.label} <small style={{ color: '#999' }}>({option.value})</small>
          </span>
        )}
        placeholder="自定义选项渲染"
      />
    </div>
  );
}
