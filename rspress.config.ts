import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { defineConfig } from '@rspress/core';

const pkg = JSON.parse(readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
const PKG_NAME = '@jswork/antd-form-schema-crud';
const BASE = process.env.DOC_BASE || '/';
// 配置文件在仓库根，文档源（mdx / 静态资源 / PWA 组件）仍在 __sites__/
const SITE_ROOT = path.join(__dirname, '__sites__');

export default defineConfig({
  root: SITE_ROOT,
  title: 'antd-form-schema-crud',
  description: 'Ant Design resource CRUD driven by antd-form-schema and show/create/update/destroy APIs.',
  lang: 'zh',
  base: BASE,
  head: [
    ['link', { rel: 'manifest', href: `${BASE}manifest.webmanifest` }],
    ['link', { rel: 'icon', type: 'image/png', href: `${BASE}icon-192.png` }],
    ['link', { rel: 'apple-touch-icon', href: `${BASE}icon-192.png` }],
    ['meta', { name: 'theme-color', content: '#0b1020' }],
    ['meta', { name: 'mobile-web-app-capable', content: 'yes' }],
    ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }],
    ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' }],
    ['meta', { name: 'apple-mobile-web-app-title', content: 'antd-form-schema-crud' }],
  ],
  globalUIComponents: [path.join(SITE_ROOT, '_pwa-update.tsx')],
  builderConfig: {
    source: {
      define: {
        __DOC_BASE__: JSON.stringify(BASE),
        // demo 直接引 src，组件里的 __VERSION__ 需要在这里补上（与 rslib 构建同值）
        __VERSION__: JSON.stringify(pkg.version),
      },
    },
    resolve: {
      alias: {
        // 精确匹配到入口文件（末尾 $）：mdx 里 `import … from PKG_NAME` 直接吃源码，
        // 不走 dist。指向 src 目录会让 rspack 在解析 `export { default } from` 重导出时 panic
        // （should be ESMExportImportedSpecifierDependency），故显式落到文件。
        [`${PKG_NAME}$`]: path.join(__dirname, 'src/index.tsx'),
      },
    },
  },
  themeConfig: {
    socialLinks: [
      {
        icon: 'github',
        mode: 'link',
        content: 'https://github.com/afeiship/antd-form-schema-crud',
      },
    ],
  },
});
