import { CodeBlock } from '@gacfox/mica-ui';

const exampleCode = `import { Button } from '@gacfox/mica-ui';

export function SaveButton() {
  return <Button variant="primary">保存</Button>;
}`;

export default function CodeBlockExample() {
  return (
    <CodeBlock
      code={exampleCode}
      language="tsx"
      title="SaveButton.tsx"
      showLineNumbers
      maxHeight={220}
    />
  );
}
