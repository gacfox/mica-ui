import { Button, ButtonGroup, SaveIcon, TrashIcon } from '@gacfox/mica-ui';

export default function IconExample() {
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>图标按钮</div>
        <ButtonGroup>
          <Button icon={<SaveIcon />}>保存</Button>
          <Button variant="danger" icon={<TrashIcon />}>
            删除
          </Button>
          <Button iconPosition="right" variant="primary">
            下一步 →
          </Button>
        </ButtonGroup>
      </div>
      <div>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>加载状态</div>
        <ButtonGroup>
          <Button loading>加载中</Button>
          <Button loading variant="primary">
            保存中
          </Button>
        </ButtonGroup>
      </div>
      <div>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>危险与链接</div>
        <ButtonGroup>
          <Button variant="danger" icon={<TrashIcon />}>
            永久删除
          </Button>
          <Button href="#/components/button" variant="text" icon={<SaveIcon />}>
            链接按钮
          </Button>
        </ButtonGroup>
      </div>
    </div>
  );
}
