import { useRef } from 'react';
import { ConnectionLine } from '@gacfox/mica-ui';

export default function ConnectionLineExample() {
  const from = useRef<HTMLSpanElement | null>(null);
  const to = useRef<HTMLSpanElement | null>(null);
  return (
    <div className="connection-line-demo">
      <div className="connection-line-demo__node connection-line-demo__node--start">
        <strong>提交申请</strong>
        <span>起点：表单提交</span>
        <span ref={from} className="connection-line-demo__port connection-line-demo__port--start" />
      </div>
      <div className="connection-line-demo__node connection-line-demo__node--end">
        <strong>审批完成</strong>
        <span>终点：流程结束</span>
        <span ref={to} className="connection-line-demo__port connection-line-demo__port--end" />
      </div>
      <ConnectionLine
        className="connection-line-demo__line"
        from={from}
        to={to}
        dashed
        animated
        arrow
      />
      <p className="connection-line-demo__hint">连接线自动跟随两个端口，并随容器尺寸重新测量。</p>
    </div>
  );
}
