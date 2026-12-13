import { Button, ButtonGroup, useToast } from '@gacfox/mica-ui';

export default function ToastExample() {
  const toast = useToast();
  return (
    <ButtonGroup>
      <Button onClick={() => toast.info('正在同步数据…', 4000)}>信息</Button>
      <Button onClick={() => toast.success('保存成功')}>成功</Button>
      <Button onClick={() => toast.warning('存在未提交的修改')}>警告</Button>
      <Button onClick={() => toast.danger('操作失败')}>错误</Button>
    </ButtonGroup>
  );
}
