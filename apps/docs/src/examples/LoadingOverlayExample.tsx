import { useState } from 'react';
import { Button, LoadingOverlay, Panel } from '@gacfox/mica-ui';

export default function LoadingOverlayExample() {
  const [loading, setLoading] = useState(false);
  return (
    <div>
      <Button onClick={() => setLoading(!loading)}>{loading ? '停止加载' : '显示遮罩'}</Button>
      <LoadingOverlay loading={loading} text="正在保存…">
        <Panel title="可编辑内容">遮罩可以放在任意容器上，内容和提示文字都使用主题令牌。</Panel>
      </LoadingOverlay>
    </div>
  );
}
