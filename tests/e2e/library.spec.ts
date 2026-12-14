import { expect, test } from '@playwright/test';
import { componentDocs } from '../../apps/docs/src/content/componentDocs';

test('renders the classic workspace and switches all three themes', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Mica UI 组件库' })).toBeVisible();
  await expect(page.locator('.workspace-layout')).toBeVisible();
  await expect(page.locator('.workspace-west')).toBeVisible();
  await expect(page.getByRole('tab', { name: '首页', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.getByRole('button', { name: '关闭 首页' })).toHaveCount(0);
  for (const category of ['指南', '通用', '布局', '导航', '数据录入', '数据展示', '反馈', '资源']) {
    const group = page.locator('.workspace-west .mica-tree > li').filter({
      has: page.getByRole('button', { name: category, exact: true }),
    });
    await expect(group).toHaveAttribute('aria-expanded', 'true');
  }

  await expect(page.locator('.site-header').getByRole('combobox')).toHaveCount(0);
  for (const [label, theme] of [
    ['经典蓝', 'classic-blue'],
    ['石板灰', 'slate-gray'],
    ['墨黑', 'ink-black'],
  ] as const) {
    const swatch = page
      .locator('.workspace-status')
      .getByRole('button', { name: label, exact: true });
    await swatch.click();
    await expect(swatch).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.site-provider')).toHaveAttribute('data-mica-theme', theme);
    await expect(page).toHaveScreenshot(`home-${theme}.png`, { fullPage: true });
  }
});

test('fills the sidebar search box and keeps spacing above the navigation tree', async ({
  page,
}) => {
  await page.goto('/');
  const navigation = page.locator('.workspace-west .site-navigation');
  const search = navigation.locator('> .mica-input-wrapper');
  const tree = navigation.locator('.mica-side-menu .mica-tree');
  const [navBox, searchBox, treeBox] = await Promise.all([
    navigation.boundingBox(),
    search.boundingBox(),
    tree.boundingBox(),
  ]);
  expect(navBox && searchBox && treeBox).toBeTruthy();
  expect(searchBox?.x ?? 0).toBeCloseTo((navBox?.x ?? 0) + 8, 0);
  expect(
    (navBox?.x ?? 0) + (navBox?.width ?? 0) - ((searchBox?.x ?? 0) + (searchBox?.width ?? 0)),
  ).toBeCloseTo(8, 0);
  expect((treeBox?.y ?? 0) - ((searchBox?.y ?? 0) + (searchBox?.height ?? 0))).toBeCloseTo(10, 0);
});

test('does not render splitters in the fixed documentation workspace', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.workspace-layout .mica-layout__splitter')).toHaveCount(0);
});

test('keeps Layout splitters inside the panel rows and resizes on drag', async ({ page }) => {
  await page.goto('/#/components/layout');
  const demo = page.locator('.demo-block').first();
  const north = demo.locator('.mica-layout__panel--north');
  const south = demo.locator('.mica-layout__panel--south');
  const west = demo.locator('.mica-layout__panel--west');
  const splitter = demo.getByRole('separator', { name: 'Resize west panel' });
  const [northBox, southBox, splitterBox, westBefore] = await Promise.all([
    north.boundingBox(),
    south.boundingBox(),
    splitter.boundingBox(),
    west.boundingBox(),
  ]);
  expect(northBox && southBox && splitterBox && westBefore).toBeTruthy();
  expect(splitterBox?.y ?? 0).toBeGreaterThanOrEqual(
    (northBox?.y ?? 0) + (northBox?.height ?? 0) - 1,
  );
  expect((splitterBox?.y ?? 0) + (splitterBox?.height ?? 0)).toBeLessThanOrEqual(
    (southBox?.y ?? 0) + 1,
  );

  await page.mouse.move(
    (splitterBox?.x ?? 0) + (splitterBox?.width ?? 0) / 2,
    (splitterBox?.y ?? 0) + (splitterBox?.height ?? 0) / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    (splitterBox?.x ?? 0) + 60,
    (splitterBox?.y ?? 0) + (splitterBox?.height ?? 0) / 2,
    { steps: 5 },
  );
  await page.mouse.up();
  const westAfter = await west.boundingBox();
  expect(westAfter?.width ?? 0).toBeGreaterThan((westBefore?.width ?? 0) + 30);
});

test('opens, activates, deduplicates and closes center tabs', async ({ page }) => {
  await page.goto('/#/guide/getting-started');
  await expect(page.getByRole('heading', { name: '快速开始', exact: true })).toBeVisible();
  await expect(page.locator('.workspace-tabs > .mica-tabs__bar').getByRole('tab')).toHaveCount(2);

  await expect(page.getByRole('textbox', { name: '全站搜索' })).toHaveCount(0);
  const search = page.getByRole('textbox', { name: '搜索组件' });
  await search.fill('DataGrid');
  await page
    .locator('.workspace-west')
    .getByRole('button', { name: 'DataGrid 数据表格', exact: true })
    .click();
  await expect(page).toHaveURL(/#\/components\/data-grid$/);
  await expect(page.getByRole('heading', { name: 'DataGrid 数据表格' })).toBeVisible();
  await search.fill('');

  await page
    .locator('.workspace-west')
    .getByRole('button', { name: 'Button 按钮', exact: true })
    .click();
  await expect(page.getByRole('tab', { name: 'Button 按钮', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.locator('.workspace-tabs > .mica-tabs__bar').getByRole('tab')).toHaveCount(4);
  await page
    .locator('.workspace-west')
    .getByRole('button', { name: 'Button 按钮', exact: true })
    .click();
  await expect(page.locator('.workspace-tabs > .mica-tabs__bar').getByRole('tab')).toHaveCount(4);

  await page.getByRole('tab', { name: 'DataGrid 数据表格', exact: true }).click();
  await page.getByRole('button', { name: '关闭 DataGrid 数据表格' }).click();
  await expect(page.getByRole('tab', { name: '快速开始', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByRole('button', { name: '关闭 快速开始' }).click();
  await expect(page.getByRole('tab', { name: '首页', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.locator('.workspace-tabs > .mica-tabs__bar').getByRole('tab')).toHaveCount(2);
});

test('scrolls long component documentation inside the active tab', async ({ page }) => {
  await page.goto('/#/components/data-grid');
  const panel = page.locator('.workspace-document:not([hidden])');
  await expect(panel).toBeVisible();
  const canScroll = await panel.evaluate((element) => element.scrollHeight > element.clientHeight);
  expect(canScroll).toBe(true);
  await panel.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  await expect.poll(() => panel.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await expect(page.getByRole('navigation', { name: '组件文档翻页' })).toBeVisible();
});

test('centers the vertical timeline line under its dots', async ({ page }) => {
  await page.goto('/#/components/timeline');
  const offsets = await page.locator('.mica-timeline--vertical').evaluate((timeline) =>
    [...timeline.querySelectorAll('.mica-timeline__item')]
      .map((item) => {
        const dot = item.querySelector('.mica-timeline__dot')?.getBoundingClientRect();
        const line = item.querySelector('.mica-timeline__line')?.getBoundingClientRect();
        if (!dot || !line) return null;
        return Math.abs(dot.left + dot.width / 2 - (line.left + line.width / 2));
      })
      .filter((offset): offset is number => offset != null),
  );
  expect(offsets.length).toBeGreaterThan(0);
  expect(Math.max(...offsets)).toBeLessThanOrEqual(1);
});

test('aligns timeline dots with text centers across normal, active and pending items', async ({
  page,
}) => {
  await page.goto('/#/components/timeline');
  const offsets = await page
    .locator('.mica-timeline--vertical .mica-timeline__item')
    .evaluateAll((items) =>
      items.map((item) => {
        const dot = item.querySelector('.mica-timeline__dot')?.getBoundingClientRect();
        const content = item.querySelector('.mica-timeline__content');
        if (!dot || !content) return null;
        const target = item.querySelector('.mica-timeline__heading strong') ?? content.firstChild;
        if (!target) return null;
        const range = document.createRange();
        range.selectNode(target);
        const text = range.getBoundingClientRect();
        return Math.abs(dot.top + dot.height / 2 - (text.top + text.height / 2));
      }),
    );
  expect(offsets.length).toBeGreaterThan(0);
  for (const offset of offsets) {
    if (offset !== null) expect(offset).toBeLessThanOrEqual(1);
  }
});

test('renders coarse slider ticks aligned with the rail', async ({ page }) => {
  await page.goto('/#/components/slider');
  const demo = page.locator('.demo-block').first();
  const sliders = demo.locator('.mica-slider');
  await expect(sliders.nth(0).locator('.mica-slider__tick')).toHaveCount(5);
  await expect(sliders.nth(1).locator('.mica-slider__tick')).toHaveCount(5);
  const [railBox, ticksBox] = await Promise.all([
    sliders.nth(0).locator('.mica-slider__rail').boundingBox(),
    sliders.nth(0).locator('.mica-slider__ticks').boundingBox(),
  ]);
  expect(railBox && ticksBox).toBeTruthy();
  expect(Math.abs((railBox?.x ?? 0) - (ticksBox?.x ?? 0))).toBeLessThanOrEqual(1);
  expect(Math.abs((railBox?.width ?? 0) - (ticksBox?.width ?? 0))).toBeLessThanOrEqual(1);
  expect(ticksBox?.y ?? 0).toBeGreaterThanOrEqual((railBox?.y ?? 0) + 17);
});

test('renders a visible ConnectionLine workflow between two ports', async ({ page }) => {
  await page.goto('/#/components/connection-line');
  const demo = page.locator('.connection-line-demo');
  const start = page.locator('.connection-line-demo__node--start');
  const end = page.locator('.connection-line-demo__node--end');
  await expect(start).toContainText('提交申请');
  await expect(end).toContainText('审批完成');
  await expect(page.getByText('连接线自动跟随两个端口，并随容器尺寸重新测量。')).toBeVisible();

  const demoBox = await demo.boundingBox();
  expect(demoBox?.width).toBeGreaterThan(300);
  const startBox = await start.boundingBox();
  const endBox = await end.boundingBox();
  expect(startBox && endBox).toBeTruthy();
  expect((startBox?.x ?? 0) + (startBox?.width ?? 0)).toBeLessThan(endBox?.x ?? 0);

  const path = page.locator('.connection-line-demo .mica-connection-line > path');
  const pathBox = await path.boundingBox();
  expect(pathBox?.width).toBeGreaterThan(80);
  expect(pathBox?.height).toBeGreaterThan(20);
});

test('aligns DataGrid grouped headers and filters with body columns', async ({ page }) => {
  await page.goto('/#/components/data-grid');
  const headerCells = page.locator('.demo-block__preview thead tr').nth(1).locator('th');
  const nameHeader = headerCells.filter({ hasText: '名称' });
  const ownerHeader = headerCells.filter({ hasText: '负责人' });
  const groupHeader = page.locator('.demo-block__preview thead .mica-grid__group').filter({
    hasText: '项目',
  });
  const nameFilter = page
    .getByRole('textbox', { name: 'Filter name' })
    .locator('xpath=ancestor::th');
  const nameCell = page.locator('.demo-block__preview tbody td').filter({ hasText: /^Mica UI$/ });

  const [nameHeaderBox, ownerHeaderBox, groupHeaderBox, nameFilterBox, nameCellBox] =
    await Promise.all([
      nameHeader.boundingBox(),
      ownerHeader.boundingBox(),
      groupHeader.boundingBox(),
      nameFilter.boundingBox(),
      nameCell.boundingBox(),
    ]);
  expect(
    nameHeaderBox && ownerHeaderBox && groupHeaderBox && nameFilterBox && nameCellBox,
  ).toBeTruthy();
  expect(Math.abs((nameHeaderBox?.x ?? 0) - (groupHeaderBox?.x ?? 0))).toBeLessThanOrEqual(1);
  expect(
    Math.abs(
      (groupHeaderBox?.x ?? 0) +
        (groupHeaderBox?.width ?? 0) -
        ((ownerHeaderBox?.x ?? 0) + (ownerHeaderBox?.width ?? 0)),
    ),
  ).toBeLessThanOrEqual(1);
  expect(Math.abs((nameFilterBox?.x ?? 0) - (nameCellBox?.x ?? 0))).toBeLessThanOrEqual(1);
  expect(Math.abs((nameFilterBox?.width ?? 0) - (nameCellBox?.width ?? 0))).toBeLessThanOrEqual(1);
});

test('does not render a clipped ellipsis beside the DataGrid detail toggle', async ({ page }) => {
  await page.goto('/#/components/data-grid');
  const toggle = page.locator('.mica-grid__detail-toggle').first();
  await expect(toggle).toHaveCSS('text-overflow', 'clip');
  await expect(toggle.getByRole('button', { name: 'Expand detail' })).toBeVisible();
});

test('keeps PropertyGrid group headers visible while collapsing rows', async ({ page }) => {
  await page.goto('/#/components/property-grid');
  const group = page.getByRole('button', { name: '外观 (1)' });
  const value = page.getByRole('cell', { name: 'classic-blue', exact: true });
  await expect(value).toBeVisible();
  await group.click();
  await expect(group).toBeVisible();
  await expect(group).toHaveAttribute('aria-expanded', 'false');
  await expect(value).toHaveCount(0);
  await group.click();
  await expect(group).toHaveAttribute('aria-expanded', 'true');
  await expect(value).toBeVisible();
});

test('keeps inactive tab state alive', async ({ page }) => {
  await page.goto('/#/themes');
  await page.getByLabel('主色').fill('#72558d');
  await page
    .locator('.workspace-west')
    .getByRole('button', { name: 'Button 按钮', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Button 按钮' })).toBeVisible();
  await page.getByRole('tab', { name: '主题实验室', exact: true }).click();
  await expect(page.getByLabel('主色')).toHaveValue('#72558d');
  await expect(page.getByRole('heading', { name: 'Button 按钮' })).toHaveCount(0);
});

test('does not expose the changelog documentation', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.locator('.workspace-west').getByRole('button', { name: '更新日志', exact: true }),
  ).toHaveCount(0);
  await page.goto('/#/guide/changelog');
  await expect(page.getByRole('heading', { name: '页面不存在' })).toBeVisible();
});

test('edits theme tokens and applies a custom theme', async ({ page }) => {
  await page.goto('/#/themes');
  await expect(page.getByRole('heading', { name: '主题实验室' })).toBeVisible();
  await page.getByRole('button', { name: /墨黑 ink-black/ }).click();
  await page.getByLabel('主色').fill('#72558d');
  await page.getByRole('button', { name: '应用到全站' }).click();
  await expect(page.locator('.site-provider')).toHaveAttribute('data-mica-theme', 'custom-brand');
  await expect(page.getByText('自定义主题已应用到官网')).toBeVisible();
});

test('renders built-in icons and Lucide integration examples', async ({ page }) => {
  await page.goto('/#/guide/icons');
  await expect(page.getByRole('heading', { name: '图标与 Lucide' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '内置图标', exact: true })).toBeVisible();
  await expect(page.getByPlaceholder('此搜索图标来自 Lucide')).toBeVisible();
  await expect(page.locator('.icon-demo__provider svg').first()).toBeVisible();
  await expect(page.getByText('Provider 全局替换内部图标')).toBeVisible();
});

test('supports mobile documentation navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/components/button');
  await expect(page.getByRole('button', { name: '菜单', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '菜单', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: '快速开始', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '快速开始', exact: true })).toBeVisible();
});

test('renders anchor buttons as real links', async ({ page }) => {
  await page.goto('/#/components/button');
  const link = page.getByRole('link', { name: '链接按钮', exact: true });
  await expect(link).toHaveAttribute('href', '#/components/button');
  await expect(link).toHaveClass(/mica-button--text/);
});

test('selects radio options in the component documentation', async ({ page }) => {
  await page.goto('/#/components/radio-button');
  const classic = page.getByRole('radio', { name: '经典', exact: true });
  const modern = page.getByRole('radio', { name: '现代', exact: true });
  await expect(classic).toBeChecked();
  await modern.click();
  await expect(modern).toBeChecked();
  await expect(classic).not.toBeChecked();
});

test('runs the interactive form documentation', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await page.goto('/#/components/form');
  await page.getByRole('button', { name: '提交变更', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: '姓名为必填项' })).toBeVisible();
  await page.getByLabel(/姓名/).fill('Ada');
  await page.getByLabel(/姓名/).press('Tab');
  await expect(page.getByRole('alert').filter({ hasText: '姓名为必填项' })).toHaveCount(0);
  await page.getByRole('button', { name: '提交变更', exact: true }).click();
  await expect(page.getByText('校验通过', { exact: true })).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('paginates the examples project list and validates password confirmation', async ({
  page,
}) => {
  await page.goto('/#/examples');
  await expect(page.getByText('Design System', { exact: true })).toBeVisible();
  await page
    .locator('.examples-page .mica-pagination')
    .getByRole('button', { name: '2', exact: true })
    .click();
  await expect(page.getByText('Theme Studio', { exact: true })).toBeVisible();
  await expect(page.getByText('Design System', { exact: true })).toHaveCount(0);

  await page.getByLabel('新密码').fill('password123');
  await page.getByLabel('确认密码').fill('password456');
  await page.getByRole('button', { name: '更新密码', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: '两次输入的密码不一致' })).toBeVisible();
});

test('shows the exact Form and RadioButton example source', async ({ page }) => {
  await page.goto('/#/components/form');
  const formDemo = page.locator('.demo-block').first();
  await formDemo.getByRole('button', { name: '查看代码', exact: true }).click();
  const formSource = await formDemo.locator('.mica-code-block pre:visible').innerText();
  expect(formSource).toContain("initialValues={{ name: '', email: '', permissions: ['read'] }}");
  expect(formSource).toContain('<FormField name="email"');
  expect(formSource).toContain('<Button type="submit"');

  await page.goto('/#/components/radio-button');
  const radioDemo = page.locator('.demo-block').first();
  await radioDemo.getByRole('button', { name: '查看代码', exact: true }).click();
  const radioSource = await radioDemo.locator('.mica-code-block pre:visible').innerText();
  expect(radioSource).toContain('value="classic"');
  expect(radioSource).toContain('value="modern"');
  expect(radioSource).toContain('defaultChecked');
});

test('opens and maximizes the desktop window documentation', async ({ page }) => {
  await page.goto('/#/components/window');
  await page.getByRole('button', { name: '打开 Window', exact: true }).click();
  await expect(page.getByRole('dialog', { name: '属性检查器' })).toBeVisible();
  await expect(page.locator('.mica-window__header')).toHaveCSS('color', 'rgb(255, 255, 255)');
  await page.getByRole('button', { name: '最大化', exact: true }).click();
  await expect(page.getByRole('dialog', { name: '属性检查器' })).toHaveAttribute(
    'data-window-state',
    'maximized',
  );
  await page.getByRole('button', { name: '还原', exact: true }).click();
  await expect(page.getByRole('dialog', { name: '属性检查器' })).toHaveAttribute(
    'data-window-state',
    'normal',
  );
});

test('renders grouped API sections for DataGrid', async ({ page }) => {
  await page.goto('/#/components/data-grid');
  await expect(page.getByRole('heading', { name: 'DataGrid 属性', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'GridColumn 属性', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'DataGridHandle', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: '类型', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'beginEdit', exact: true })).toBeVisible();
});

test('pads TextBox addons away from the field borders', async ({ page }) => {
  await page.goto('/#/components/text-box');
  const before = page.locator('.mica-input__addon--before').first();
  const after = page.locator('.mica-input__addon--after').first();
  await expect(before).toBeVisible();
  await expect(after).toBeVisible();
  await expect(before).toHaveCSS('padding-left', '7px');
  await expect(after).toHaveCSS('padding-right', '7px');
});

test('does not render a vertical scrollbar in horizontal tabs', async ({ page }) => {
  await page.goto('/#/components/tabs');
  const scroller = page.locator('.demo-block').first().locator('.mica-tabs__scroller');
  await expect(scroller).toHaveCSS('overflow-x', 'auto');
  await expect(scroller).toHaveCSS('overflow-y', 'hidden');
});

test('keeps interactive addons flush with the field border', async ({ page }) => {
  await page.goto('/#/components/search-box');
  const searchWrapper = page.locator('.demo-block').first().locator('.mica-input-wrapper');
  const category = searchWrapper.locator('.mica-search__category');
  const searchButton = searchWrapper.locator('.mica-input__search');
  const [searchBox, categoryBox, searchButtonBox] = await Promise.all([
    searchWrapper.boundingBox(),
    category.boundingBox(),
    searchButton.boundingBox(),
  ]);
  expect(searchBox && categoryBox && searchButtonBox).toBeTruthy();
  expect(Math.abs((categoryBox?.x ?? 0) - (searchBox?.x ?? 0))).toBeLessThanOrEqual(2);
  expect(
    Math.abs(
      (searchBox?.x ?? 0) +
        (searchBox?.width ?? 0) -
        ((searchButtonBox?.x ?? 0) + (searchButtonBox?.width ?? 0)),
    ),
  ).toBeLessThanOrEqual(2);

  await page.goto('/#/components/combo-box');
  const comboWrapper = page.locator('.demo-block').first().locator('.mica-input-wrapper');
  const comboArrow = comboWrapper.locator('.mica-combo__arrow');
  const [comboBox, comboArrowBox] = await Promise.all([
    comboWrapper.boundingBox(),
    comboArrow.boundingBox(),
  ]);
  expect(comboBox && comboArrowBox).toBeTruthy();
  expect(
    Math.abs(
      (comboBox?.x ?? 0) +
        (comboBox?.width ?? 0) -
        ((comboArrowBox?.x ?? 0) + (comboArrowBox?.width ?? 0)),
    ),
  ).toBeLessThanOrEqual(2);

  await page.goto('/#/components/number-box');
  const numberWrapper = page.locator('.demo-block').first().locator('.mica-input-wrapper');
  const numberAddon = numberWrapper.locator('.mica-input__addon--before');
  const numberAffix = numberWrapper.locator('.mica-number__affix');
  await expect(numberAddon).toHaveCSS('padding-left', '7px');
  await expect(numberWrapper.locator('.mica-input')).toHaveCSS('padding-left', '3px');
  await expect(numberAffix).toHaveCSS('padding-right', '4px');
});

test('uses TextArea and CodeBlock in the documentation', async ({ page }) => {
  await page.goto('/#/components/textarea');
  const textarea = page.getByPlaceholder('请输入多行说明');
  await textarea.fill('多行内容');
  await expect(page.getByText('4 / 200')).toBeVisible();

  await page.goto('/#/components/code-block');
  await page.getByRole('button', { name: '复制', exact: true }).click();
  await expect(page.getByRole('button', { name: '已复制', exact: true })).toBeVisible();
});

for (const doc of componentDocs) {
  test(`renders ${doc.slug} demo and its exact source`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(`/#/components/${doc.slug}`);
    await expect(page.getByRole('heading', { name: doc.title, exact: true })).toBeVisible();
    const demo = page.locator('.demo-block').first();
    await demo.getByRole('button', { name: '查看代码', exact: true }).click();
    const source = await demo.locator('.mica-code-block pre:visible').innerText();
    expect(source).toContain('export default function');
    expect(source).toContain('@gacfox/mica-ui');
    expect(pageErrors).toEqual([]);
  });
}
