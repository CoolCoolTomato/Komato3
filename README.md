# Komato3

CoolCoolTomato 的个人展示站，以滚动动画、3D 模型和 WebGL 特效展示个人介绍、文章入口、历年网站、产品与联系方式。

## 本地开发

安装与 Vite 7 兼容的 Node.js 及 pnpm 后运行：

```bash
pnpm install
pnpm dev
```

| 命令 | 用途 |
| --- | --- |
| `pnpm lint` | 检查代码规范与 React Hook 使用 |
| `pnpm typecheck` | 检查应用和 Vite 配置的 TypeScript 类型 |
| `pnpm build` | 类型检查并生成 `dist/` 发布文件 |
| `pnpm preview` | 本地预览构建结果 |
| `pnpm format` | 格式化项目中的 TypeScript 文件 |

## 页面模式

- **Tomato**：白底番茄红风格，包含首页、About Me、文章、历年网站、产品、联系与 Hack 模式入口。
- **Hack**：深色风格，包含身份、安全研究和工具画廊三屏，以及联动的人物模型和背景转场。

模式保存在 `localStorage.mode`，切换模式会刷新页面。Hack 页面右上角的电源按钮可返回 Tomato 模式。颜色主题使用独立的 `localStorage.theme`；在非输入区域按 `D` 可切换明暗主题，但页面中明确指定的颜色不会随主题改变。

## 技术与目录

使用 React 19、TypeScript、Vite 7、Tailwind CSS 4 和 shadcn/ui；图形与动画使用 Three.js、React Three Fiber、原生 WebGL、OGL 和 GSAP。

```text
src/
  App.tsx                       模式选择与页面编排
  components/
    app-preloader.tsx           Tomato 资源预加载与进场
    full-screen-scroll.tsx      Tomato 滚动、吸附和视差
    tomato/                    Tomato 页面与图形效果
    hack/                      Hack 页面、加载器与背景转场
    ui/                        按钮、文字、光标与画廊组件
  lib/                         图片缓存、滚动与样式工具
public/                        图片、GLB 模型与番茄序列帧
```

内容与外部链接主要定义在页面组件中，当前没有后端、数据库或客户端路由。文章链接位于 `section-three.tsx`，历年网站位于 `section-four.tsx`，产品位于 `section-five.tsx`，联系方式位于 `section-six.tsx`。

## 动画与资源维护

- Tomato 使用内部容器滚动，Hack 使用窗口滚动。新增动画时需要监听对应的滚动来源。
- `FullScreenScroll` 的吸附与转场依赖 section 索引；调整 `App.tsx` 中的页面顺序时，需要同步检查这些索引。
- Tomato 加载器预加载 137 张 WebP 序列帧、展示图片、番茄模型和 HDR 环境贴图；Hack 加载器预加载工具图片和人物模型。
- 图片通过 `src/lib/image-cache.ts` 缓存。更换资源时，需要同步维护加载器清单及引用路径，保留文件名大小写。
- 部分 WebGL 效果共享画布，并通过可见性检测暂停绘制。修改图形模块时应保留事件、计时器和图形资源的清理逻辑。
- 按钮样式变体从 `src/components/ui/button-variants.ts` 导出，按钮组件从 `src/components/ui/button.tsx` 导出。
- 构建后的站点使用以 `/` 开头的资源路径，默认部署在域名根目录；部署到子路径前需要同时调整 Vite 配置和资源引用。

目前没有自动化测试脚本。提交前运行 `pnpm lint`、`pnpm typecheck` 和 `pnpm build`，并在浏览器检查两种模式的加载退场、滚动切屏、模型交互和移动端布局。
