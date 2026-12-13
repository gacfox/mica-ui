import { TextArea } from '@gacfox/mica-ui';

export default function TextAreaExample() {
  return (
    <TextArea
      placeholder="请输入多行说明"
      autoSize={{ minRows: 3, maxRows: 6 }}
      maxLength={200}
      showCount
      wrapperStyle={{ width: '100%' }}
    />
  );
}
