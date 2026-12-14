import { Button } from '@gacfox/mica-ui';
import { ApiTable, DemoBlock, PageHeader } from '../docs-ui';
import { componentDocs, getComponentDoc } from '../content/componentDocs';
import { getComponentExample, getComponentSubExamples } from '../examples/registry';
import { navigate } from '../router';

export default function ComponentDocPage({ slug }: { slug: string }) {
  const doc = getComponentDoc(slug);
  if (!doc) return <NotFound />;
  const example = getComponentExample(slug);
  const Example = example.Component;
  const subExamples = getComponentSubExamples(slug);
  const index = componentDocs.indexOf(doc);
  const previous = componentDocs[index - 1];
  const next = componentDocs[index + 1];
  return (
    <article className="doc-page component-doc-page">
      <PageHeader eyebrow={doc.category} title={doc.title} description={doc.description} />
      <DemoBlock code={example.code}>
        <Example />
      </DemoBlock>
      {subExamples?.map((sub) => (
        <DemoBlock key={sub.title} title={sub.title} code={sub.code}>
          <sub.Component />
        </DemoBlock>
      ))}
      {doc.api.map((section) => (
        <ApiTable
          key={section.title}
          title={section.title}
          description={section.description}
          kind={section.kind}
          inherits={section.inherits}
          props={section.props}
        />
      ))}
      <section className="doc-notes">
        <h2>使用建议</h2>
        <p>
          组件支持受控与非受控用法。复杂业务中建议将值、加载状态和错误状态交由页面统一管理；展示和临时弹层状态可以留给组件内部。
        </p>
      </section>
      <nav className="doc-pager" aria-label="组件文档翻页">
        {previous ? (
          <Button onClick={() => navigate(`/components/${previous.slug}`)}>
            ← {previous.title}
          </Button>
        ) : (
          <span />
        )}
        {next && (
          <Button onClick={() => navigate(`/components/${next.slug}`)}>{next.title} →</Button>
        )}
      </nav>
    </article>
  );
}

export function NotFound() {
  return (
    <div className="not-found">
      <span>404</span>
      <h1>页面不存在</h1>
      <p>链接可能已变更，或者组件文档尚未迁移。</p>
      <Button variant="primary" onClick={() => navigate('/')}>
        返回首页
      </Button>
    </div>
  );
}
