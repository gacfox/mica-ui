import { useState } from 'react';
import { TabPanel, Tabs, Button, useToast } from '@gacfox/mica-ui';

export default function PositionExample() {
  const toast = useToast();
  const [active, setActive] = useState('a');
  const [tabCount, setTabCount] = useState(3);
  const [position, setPosition] = useState<'top' | 'bottom' | 'left' | 'right'>('top');

  return (
    <div style={{ display: 'grid', gap: 8, width: '100%' }}>
      <div className="demo-inline">
        {(['top', 'bottom', 'left', 'right'] as const).map((pos) => (
          <Button
            key={pos}
            size="small"
            variant={position === pos ? 'primary' : 'default'}
            onClick={() => setPosition(pos)}
          >
            {pos === 'top' ? '上' : pos === 'bottom' ? '下' : pos === 'left' ? '左' : '右'}
          </Button>
        ))}
        <Button size="small" onClick={() => setTabCount((n) => n + 1)}>
          新增页签
        </Button>
      </div>
      <Tabs
        activeKey={active}
        onChange={setActive}
        tabPosition={position}
        keepAlive
        addable
        scrollable
        onAdd={() => setTabCount((n) => n + 1)}
        onClose={(key) => toast.info(`关闭：${key}`)}
      >
        {Array.from({ length: tabCount }, (_, i) => {
          const key = String.fromCharCode(97 + i);
          return (
            <TabPanel key={key} tabKey={key} title={`页签 ${key.toUpperCase()}`} closable>
              {`页签 ${key.toUpperCase()} 内容`}
              {i === 0 && (
                <p style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
                  保持激活时面板不卸载（keepAlive）
                </p>
              )}
            </TabPanel>
          );
        })}
      </Tabs>
    </div>
  );
}
