import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Button,
  CodeBlock as MicaCodeBlock,
  DataGrid,
  GridColumn,
  Panel,
  ToastProvider,
  useToast,
  type CodeBlockProps,
} from '@gacfox/mica-ui';

export function CodeBlock(props: CodeBlockProps) {
  const toast = useToast();
  return (
    <MicaCodeBlock
      {...props}
      onCopy={(code) => {
        props.onCopy?.(code);
        toast.success('代码已复制');
      }}
      onCopyError={() => {
        props.onCopyError?.();
        toast.danger('复制失败，请手动选择代码');
      }}
    />
  );
}

export function DemoBlock({
  children,
  code,
  title = '基本用法',
}: {
  children: ReactNode;
  code: string;
  title?: string;
}) {
  const [showCode, setShowCode] = useState(false);
  return (
    <Panel className="demo-block" bodyClassName="demo-block__body">
      <div className="demo-block__heading">
        <h2>{title}</h2>
        <Button size="small" variant="text" onClick={() => setShowCode((value) => !value)}>
          {showCode ? '隐藏代码' : '查看代码'}
        </Button>
      </div>
      <div className="demo-block__preview">{children}</div>
      {showCode && <CodeBlock code={code} />}
    </Panel>
  );
}

export interface ApiProp {
  name: string;
  type: string;
  description: string;
  defaultValue?: string;
}

export function ApiTable({
  props,
  title = 'API',
  description,
  kind = 'props',
  inherits,
}: {
  props: ApiProp[];
  title?: string;
  description?: string;
  kind?: 'props' | 'methods' | 'types';
  inherits?: string[];
}) {
  const nameTitle = kind === 'methods' ? '方法' : kind === 'types' ? '字段' : '属性';
  const typeTitle = kind === 'methods' ? '签名' : '类型';
  return (
    <section className="api-section">
      <h2>{title}</h2>
      {description && <p className="api-section__description">{description}</p>}
      {inherits && inherits.length > 0 && (
        <p className="api-section__inherits">
          继承：
          {inherits.map((item) => (
            <code key={item}>{item}</code>
          ))}
          的属性。
        </p>
      )}
      <DataGrid<ApiProp> rows={props} rowKey="name" emptyText="该组件仅通过组合方式使用">
        <GridColumn<ApiProp>
          field="name"
          title={nameTitle}
          width="20%"
          render={(value) => <code>{String(value)}</code>}
        />
        <GridColumn<ApiProp>
          field="type"
          title={typeTitle}
          width="28%"
          render={(value) => <code>{String(value)}</code>}
        />
        <GridColumn<ApiProp> field="description" title="说明" />
        {kind !== 'methods' && (
          <GridColumn<ApiProp>
            field="defaultValue"
            title="默认值"
            width="14%"
            render={(value) => (value ? <code>{String(value)}</code> : '—')}
          />
        )}
      </DataGrid>
    </section>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description: string;
}) {
  return (
    <header className="page-heading">
      {eyebrow && <span className="page-heading__eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}

export function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="guide-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export { ToastProvider };
