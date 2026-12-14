import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = process.cwd();
const docsDir = path.join(root, 'apps/docs/src/content/docs');
const componentsDir = path.join(root, 'packages/react/src/components');
let source;

function readString(node) {
  return node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    ? node.text
    : undefined;
}

function getProperty(object, name) {
  if (!object || !ts.isObjectLiteralExpression(object)) return undefined;
  const property = object.properties.find(
    (item) => ts.isPropertyAssignment(item) && item.name.getText(source) === name,
  );
  return property?.initializer;
}

function readStringArray(node) {
  if (!node || !ts.isArrayLiteralExpression(node)) return [];
  return node.elements.map(readString).filter((item) => item !== undefined);
}

function readProps(node) {
  if (!node || !ts.isArrayLiteralExpression(node)) return [];
  return node.elements
    .map((item) => {
      if (!ts.isCallExpression(item)) return undefined;
      if (item.expression.getText(source) !== 'p') return undefined;
      return readString(item.arguments[0]);
    })
    .filter((item) => item !== undefined);
}

const sections = [];

function visit(node) {
  if (ts.isCallExpression(node)) {
    const callee = node.expression.getText(source);
    if (callee === 'docApi' && node.arguments.length >= 5) {
      const slug = readString(node.arguments[0]);
      const api = node.arguments[4];
      if (slug && ts.isArrayLiteralExpression(api)) {
        api.elements.forEach((element) => {
          if (!ts.isObjectLiteralExpression(element)) return;
          const title = readString(getProperty(element, 'title')) ?? 'API';
          const kind = readString(getProperty(element, 'kind')) ?? 'props';
          const sourceNode = getProperty(element, 'source');
          const file = sourceNode && readString(getProperty(sourceNode, 'file'));
          const interfaces = sourceNode
            ? readStringArray(getProperty(sourceNode, 'interfaces'))
            : [];
          const props = readProps(getProperty(element, 'props'));
          const native = readStringArray(getProperty(element, 'native'));
          if (file) sections.push({ slug, title, kind, file, interfaces, props, native });
        });
      }
    }
  }
  ts.forEachChild(node, visit);
}
for (const entry of fs.readdirSync(docsDir)) {
  if (!entry.endsWith('.ts') || entry === 'helpers.ts') continue;
  const file = path.join(docsDir, entry);
  source = ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  visit(source);
}

function loadSource(fileName) {
  const fullPath = path.isAbsolute(fileName) ? fileName : path.join(componentsDir, fileName);
  if (!fs.existsSync(fullPath)) throw new Error(`找不到源文件：${fullPath}`);
  return ts.createSourceFile(
    fullPath,
    fs.readFileSync(fullPath, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
}

const declarationCache = new Map();

function getDeclarations(file) {
  if (declarationCache.has(file.fileName)) return declarationCache.get(file.fileName);
  const declarations = new Map();
  file.forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) {
      declarations.set(node.name.text, node);
    }
  });
  declarationCache.set(file.fileName, declarations);
  file.forEachChild((node) => {
    if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier)) return;
    const specifier = node.moduleSpecifier.text;
    if (!specifier.startsWith('.')) return;
    const basePath = path.resolve(path.dirname(file.fileName), specifier);
    const importedPath = ['.tsx', '.ts'].map((ext) => `${basePath}${ext}`).find(fs.existsSync);
    if (!importedPath) return;
    for (const [name, declaration] of getDeclarations(loadSource(importedPath))) {
      if (!declarations.has(name)) declarations.set(name, declaration);
    }
  });
  return declarations;
}

function memberNames(declaration, seen = new Set()) {
  if (seen.has(declaration)) return [];
  seen.add(declaration);
  if (ts.isInterfaceDeclaration(declaration) || ts.isTypeLiteralNode(declaration)) {
    return declaration.members
      .map((member) => (member.name ? member.name.getText(declaration.getSourceFile()) : undefined))
      .filter(Boolean);
  }
  if (ts.isTypeAliasDeclaration(declaration)) {
    const type = declaration.type;
    if (ts.isTypeLiteralNode(type)) return memberNames(type, seen);
    if (ts.isIntersectionTypeNode(type)) {
      return type.types.flatMap((part) => memberNames(part, seen));
    }
    if (ts.isTypeReferenceNode(type) && ts.isIdentifier(type.typeName)) {
      const declarations = getDeclarations(declaration.getSourceFile());
      const target = declarations.get(type.typeName.text);
      return target ? memberNames(target, seen) : [];
    }
  }
  return [];
}

function collectMembers(file, names) {
  const result = new Set();
  const declarations = getDeclarations(file);
  for (const name of names) {
    const declaration = declarations.get(name);
    if (!declaration) {
      throw new Error(`接口 ${name} 不存在`);
    }
    memberNames(declaration).forEach((member) => result.add(member));
  }
  return [...result];
}

let failed = false;
for (const section of sections) {
  const file = loadSource(section.file);
  let actual;
  try {
    actual = collectMembers(file, section.interfaces);
  } catch (error) {
    console.error(`✗ ${section.slug} / ${section.title}：${error.message}`);
    failed = true;
    continue;
  }
  const documented = new Set(section.props.map((name) => name.replace(/\s+/g, '')));
  const missing = actual.filter((name) => !documented.has(name));
  const unknown = section.props.filter(
    (name) => !actual.includes(name) && !(section.native ?? []).includes(name),
  );
  if (missing.length || unknown.length) {
    failed = true;
    console.error(`✗ ${section.slug} / ${section.title}`);
    if (missing.length) console.error(`  缺少：${missing.join(', ')}`);
    if (unknown.length) console.error(`  多余：${unknown.join(', ')}`);
  } else {
    console.log(`✓ ${section.slug} / ${section.title}（${actual.length} 项）`);
  }
}

if (!sections.length) {
  console.error('没有找到带 source 的 API 分节，请先迁移组件文档。');
  process.exit(1);
}

if (failed) process.exit(1);
console.log(`API 文档校验通过：${sections.length} 个分节。`);
