import { useState } from 'react';
import { Button, Panel } from '@gacfox/mica-ui';

export default function PanelExample() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Panel
      title="工作面板"
      collapsible
      loading={loading}
      error={error}
      onRetry={() => setError(null)}
      tools={
        <Button size="small" variant="text" onClick={() => setLoading(!loading)}>
          {loading ? '停止加载' : '模拟加载'}
        </Button>
      }
    >
      <p>面板正文支持任意 React 内容，也内置加载和错误状态。</p>
      <Button size="small" onClick={() => setError('数据加载失败')}>
        模拟错误
      </Button>
    </Panel>
  );
}
