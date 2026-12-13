import { useEffect, useRef } from 'react';
import { Button, ButtonGroup, useMessager, useToast } from '@gacfox/mica-ui';

export default function MessagerExample() {
  const messager = useMessager();
  const toast = useToast();
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function startProgress() {
    const progress = messager.progress({
      title: '导入数据',
      content: '正在准备文件…',
      value: 0,
      closable: false,
    });
    let value = 0;
    const tick = () => {
      value += 20;
      progress.update(value, value === 100 ? '导入完成' : `已完成 ${value}%`);
      if (value < 100) {
        timer.current = window.setTimeout(tick, 500);
      } else {
        timer.current = window.setTimeout(() => {
          progress.close();
          toast.success('数据导入完成');
        }, 500);
      }
    };
    timer.current = window.setTimeout(tick, 300);
  }

  return (
    <ButtonGroup>
      <Button
        onClick={() => {
          void messager.confirm({ title: '确认操作', content: '是否继续？' }).then((result) => {
            toast.info(result ? '已确认' : '已取消');
          });
        }}
      >
        打开确认消息
      </Button>
      <Button variant="primary" onClick={startProgress}>
        导入并显示进度
      </Button>
    </ButtonGroup>
  );
}
