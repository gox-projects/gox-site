import * as path from 'node:path';
import { defineConfig } from '@rspress/core';

const CORE_REPO = 'https://github.com/robertpanvip/gox-core';

export default defineConfig({
  root: path.join(__dirname, 'docs'),
  lang: 'zh-CN',
  title: 'GoX',
  // 部署基础路径（GitHub Pages 子路径）；站内跳转经 withBase 自动适配。
  base: '/gox-site/',
  description: 'GoX（.gx）— 编译到 Go 的薄语法层语言，可读、可调试、可 go build。',
  icon: '/gox-logo.svg',
  logo: '/gox-logo.svg',
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '快速开始', link: '/guide/start/getting-started' },
      { text: '语言特性', link: '/guide/language/features', activeMatch: '^/guide/language/' },
      { text: '桌面端', link: '/guide/desktop/backends', activeMatch: '^/guide/desktop/' },
      { text: '架构', link: '/#architecture' },
      { text: 'CLI', link: '/api/commands', activeMatch: '^/api/' },
    ],
    socialLinks: [
      { icon: 'github', mode: 'link', content: CORE_REPO },
    ],
    footer: {
      message: 'GoX — 编译到 Go 的薄语法层语言',
      copyright: '© 2026 GoX',
    },
    search: true,
    darkMode: true,
  },
});
