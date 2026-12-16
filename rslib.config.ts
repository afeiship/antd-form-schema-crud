import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { pluginReact } from '@rsbuild/plugin-react';
import { defineConfig } from '@rslib/core';

const pkg = JSON.parse(readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));

// lib 级 banner：js 与 dts 各注入一次。
const BANNER = [
  '/*!',
  ` * name: ${pkg.name}`,
  ` * description: ${pkg.description}`,
  ` * homepage: ${pkg.homepage}`,
  ` * version: ${pkg.version}`,
  ' */',
].join('\n');

export default defineConfig({
  plugins: [pluginReact()],
  source: {
    entry: {
      index: './src/index.tsx',
    },
    // 源码里的 __VERSION__（组件 version 字段）在构建期替换成真实版本号
    define: {
      __VERSION__: JSON.stringify(pkg.version),
    },
  },
  banner: { js: BANNER, dts: BANNER },
  output: {
    // 浏览器库：react / react-dom / antd / @jswork/antd-form-schema 由
    // package.json 的 peerDependencies 自动 external，依赖重复不会打进来
    target: 'web',
    sourceMap: true,
    // 库产物不压缩，方便排查
    minify: false,
  },
  lib: [
    {
      format: 'esm',
      // 声明文件用 api-extractor 压成单个 dist/index.d.ts（对齐原 tsup 产物），
      // 并用独立的 tsconfig.build.json 限定范围，避免把 __tests__、配置文件也出成声明
      dts: { bundle: { tsconfigPath: './tsconfig.build.json' } },
      output: {
        filename: { js: '[name].mjs' },
        // style.css 对外导出的契约文件：源 CSS 全是普通选择器，原样拷贝即可，
        // 不再走 lightningcss 处理管线；只挂在 esm 项，避免两种格式重复拷贝
        copy: [{ from: 'src/styles/index.css', to: 'style.css' }],
      },
    },
    {
      format: 'cjs',
      // 声明文件两种格式共用同一批 .d.ts，只在 esm 项生成，避免两个 lib 并发写同一个文件
      dts: false,
      // 包是 "type": "module"，cjs 产物必须用 .cjs 后缀，否则 require() 会静默拿到空对象
      output: { filename: { js: '[name].cjs' } },
    },
  ],
});
