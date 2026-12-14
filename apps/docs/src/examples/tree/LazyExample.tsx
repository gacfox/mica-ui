import { useState } from 'react';
import { Tree, type TreeNode } from '@gacfox/mica-ui';

export default function LazyExample() {
  const [data, setData] = useState<TreeNode[]>([
    { key: '1', label: '目录一', hasChildren: true },
    { key: '2', label: '目录二', hasChildren: true },
    {
      key: '3',
      label: '目录三（已有子节点）',
      children: [{ key: '3-1', label: '静态子项', children: [] }],
    },
  ]);

  const [checked, setChecked] = useState<import('react').Key[]>(['3-1']);

  return (
    <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
      <div>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>懒加载 + 受控勾选</div>
        <Tree
          data={data}
          checkbox
          cascadeCheck
          checkedKeys={checked}
          onCheckedKeysChange={(keys) => setChecked(keys)}
          onDataChange={setData}
          loadChildren={async (node) => {
            await new Promise((resolve) => setTimeout(resolve, 500));
            return [
              { key: `${node.key}-a`, label: `动态子项 A（${node.label}）` },
              { key: `${node.key}-b`, label: `动态子项 B（${node.label}）` },
            ];
          }}
        />
      </div>
      <div>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>仅叶子节点可勾选</div>
        <Tree
          data={[
            {
              key: 'a',
              label: '根节点',
              children: [
                { key: 'a-1', label: '叶子 A' },
                { key: 'a-2', label: '叶子 B' },
              ],
            },
          ]}
          checkbox
          onlyLeafCheck
          defaultExpandedKeys={['a']}
        />
      </div>
    </div>
  );
}
