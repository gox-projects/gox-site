# GoX 品牌官网

GoX（`.gx`）—— 编译到 Go 的薄语法层语言 —— 的官方品牌站点，基于 [Rspress](https://rspress.rs) v2 构建。

## 结构

- `docs/` — 站点内容（首页、指南、CLI 文档）
- `components/HomePage.tsx` — 品牌首页组件（Hero / 特性 / 代码对比 / 三仓架构 / 快速开始 / CTA）
- `components/home.css` — 官网样式（青蓝渐变品牌主题、响应式、明暗兼容）
- `theme/index.tsx` — 通过 `HomeLayout` 具名导出覆盖默认首页
- `theme/index.css` — Rspress 主题变量（品牌色）
- `rspress.config.ts` — 站点配置（导航、语言、Logo、搜索）

## 本地开发

```bash
pnpm install
pnpm run dev       # 开发服务器
pnpm run build     # 生产构建（输出到 doc_build/）
pnpm run preview   # 预览生产构建
```

## 部署

`doc_build/` 为纯静态产物，可部署到任意静态托管（GitHub Pages、Cloudflare Pages、Vercel 等）。

站点内容对应语言核心仓库 [gox-core](https://github.com/robertpanvip/gox-core)。
