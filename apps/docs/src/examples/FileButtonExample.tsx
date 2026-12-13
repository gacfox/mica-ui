import { FileButton, useToast } from '@gacfox/mica-ui';

export default function FileButtonExample() {
  const toast = useToast();
  return (
    <FileButton
      multiple
      showFileName
      onChange={(files) => toast.info(`选择了 ${files.length} 个文件`)}
    >
      选择文件
    </FileButton>
  );
}
