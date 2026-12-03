import * as path from 'node:path';
import { defineConfig } from '@rspress/core';

const CORE_REPO = 'https://github.com/robertpanvip/gox-core';

export default defineConfig({
  root: path.join(__dirname, 'docs'),
  lang: 'zh-CN',
  title: 'GoX',
  base: '/gox-site/',
  description: 'GoX（.gx）— 编译到 Go 的薄语法层语言，可读、可调试、可 go build。',
  icon: '/gox-logo.svg',
  logo: '/gox-logo.svg',
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '指南', link: '/guide/start/introduction', activeMatch: '^/guide/' },
      { text: '特性', link: '/#features' },
      { text: '架构', link: '/#architecture' },
      { text: '快速开始', link: '/guide/start/getting-started' },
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
