import { PropertyGrid, type PropertyGridRow } from '@gacfox/mica-ui';

const rows: PropertyGridRow[] = [
  { name: '站点名称', value: 'Mica UI', group: '基本' },
  {
    name: '主题色',
    value: 'classic-blue',
    group: '基本',
    editor: {
      type: 'combo',
      options: [
        { value: 'classic-blue', label: '经典蓝' },
        { value: 'slate-gray', label: '石板灰' },
        { value: 'ink-black', label: '墨黑' },
      ],
    },
  },
  {
    name: '每页记录数',
    value: 20,
    group: '表格',
    editor: { type: 'number' },
  },
  { name: '显示行号', value: true, group: '表格', editor: { type: 'checkbox' } },
  {
    name: '启用缓存',
    value: true,
    group: '性能',
    editor: { type: 'checkbox' },
  },
  {
    name: '创建时间',
    value: new Date(2026, 0, 1),
    group: '其他',
    editor: { type: 'date' },
  },
];

export default function EditorExample() {
  return (
    <div style={{ width: '100%', maxWidth: 560 }}>
      <PropertyGrid rows={rows} showGroup />
    </div>
  );
}
