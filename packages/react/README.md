# @gacfox/mica-ui

复古桌面风格的 React 组件库，支持 React 18/19、TypeScript、三套内置主题和用户自定义设计令牌。

```tsx
import { MicaProvider, Button } from '@gacfox/mica-ui';
import '@gacfox/mica-ui/styles.css';

export const App = () => (
  <MicaProvider theme="classic-blue">
    <Button variant="primary">保存</Button>
  </MicaProvider>
);
```

主题：`classic-blue`、`slate-gray`、`ink-black`。使用 `defineTheme()` 扩展主题。

内置图标从 `@gacfox/mica-ui/icons` 导出。组件的 `icon` 属性接受 ReactNode，Provider 的 `icons` 配置支持使用 Lucide 等第三方图标统一替换内部默认图标。

完整示例、表单、远程数据和发布说明见仓库根目录 README。
