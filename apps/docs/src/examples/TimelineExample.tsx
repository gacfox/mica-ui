import { Timeline } from '@gacfox/mica-ui';

export default function TimelineExample() {
  return (
    <Timeline
      items={[
        { key: 1, title: '创建工单', time: '09:20', content: '由 Ada 创建，等待处理。' },
        { key: 2, title: '开始处理', time: '10:05', content: '已分配给前端团队。', active: true },
        { key: 3, title: '发布上线', time: '预计 18:00' },
      ]}
      pending="等待发布确认"
    />
  );
}
