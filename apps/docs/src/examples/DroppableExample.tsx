import { Droppable, useToast } from '@gacfox/mica-ui';

export default function DroppableExample() {
  const toast = useToast();
  return (
    <Droppable
      className="demo-drop-zone"
      onDropData={(data) => toast.info(data['text/plain'] ?? '已放置')}
    >
      将文本拖放到这里
    </Droppable>
  );
}
