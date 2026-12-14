import { Button, ButtonGroup } from '@gacfox/mica-ui';

export default function VariantsExample() {
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>尺寸</div>
        <ButtonGroup>
          <Button size="small">小</Button>
          <Button size="middle">中</Button>
          <Button size="large">大</Button>
        </ButtonGroup>
      </div>
      <div>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>视觉类型</div>
        <ButtonGroup>
          <Button variant="default">默认</Button>
          <Button variant="primary">主要</Button>
          <Button variant="danger">危险</Button>
          <Button variant="text">文字</Button>
        </ButtonGroup>
      </div>
    </div>
  );
}
