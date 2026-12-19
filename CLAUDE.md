# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目定位

`@jswork/antd-form-schema-crud` 是一个已发布的 NPM 库：在 `@jswork/antd-form-schema` 的 schema 之上补 CRUD 那一层（`index / show / create / update / destroy` 接口约定、卡片骨架、底部工具栏、查询区、分页、行内动作）。仓库根即库本体，**没有 workspace 子包**；构建用 rslib，文档站用 Rspress v2，测试用 vitest。

核心边界：数据层、路由、鉴权都在宿主；本库只组织 antd 组件与 schema，不接管取数与跳转。

## 常用命令

- `pnpm typecheck` — TypeScript 类型检查（`src` + `__tests__`）
- `pnpm test` — vitest（jsdom + Testing Library），不是 Jest/Bun test
- `pnpm test:watch` — vitest watch
- `pnpm build` — rslib 构建（ESM + CJS + 单文件 d.ts + style.css）
- `pnpm dev` — rslib watch
- `pnpm docs:dev` — Rspress v2 文档站
- `pnpm docs:build` — 构建到 `doc_build/`，再由 `scripts/stamp.mjs` 写入 SW 构建指纹
- `pnpm release` — release-it（测试 → 版本 → 构建 → GitHub Release）

## 架构

- `src/index.tsx` — 唯一公开出口：两个组件、两个 action hook、`queryPlugins` / `defineQueryPlugin`、`resolveApi` 等工具、三层 `configure*` / `get*` / `reset*`，以及全部公开类型。**有 default export**（= `SchemaCrudForm`）
- `src/components/schema-crud-form.tsx` / `schema-crud-list.tsx` — 两个外层组件，负责资源解析、模式管理、成功 / 失败回调与工具栏
- `src/components/form/*` — 表单内部：`use-schema-crud-form-state`（模式与请求态）、`use-form-request-state`、`use-form-navigation`、`schema-form-body`、`resolve-form-config`、`form-state.types`
- `src/components/list/*` — 列表内部：`list-table`、`list-toolbar`、`list-state-alert`、`row-action*`、`schema-crud-list-query`、`use-schema-crud-list-state`
- `src/components/query/plugins.tsx` — `queryPlugins` 与 `defineQueryPlugin`
- `src/hooks/*` — `useCrudListActions` / `useCrudFormActions`，按 surface + scope 注册实例 API
- `src/api.ts`、`src/defaults.ts`、`src/types.ts`、`src/utils/*` — 接口解析、全局默认、类型与工具
- `src/styles/index.css` — 唯一 CSS，构建时原样拷到 `dist/style.css`

## 构建配置（rslib.config.ts）

- `index.mjs` / `index.cjs` / `index.d.ts`（api-extractor 压成单文件，`tsconfig.build.json` 限定范围，避免把测试与配置文件出成声明）
- 包是 `"type": "module"`，**CJS 必须用 `.cjs` 后缀**：`.cjs.js` 在 `type: module` 下被 `require()` 会静默返回 `{}`
- 入口既有 default 也有命名导出：**不要**覆写 `output.library.export`，否则命名导出全丢；CJS 侧保留 `{ default, ...named }` 标准形态
- `dts` 只开在 esm 项（两个 format 并发写同一批声明会打架）
- CSS：`output.copy` 把 `src/styles/index.css` 送到 `dist/style.css`，不走 CSS 处理管线（源文件无 nesting，minify 收益可忽略）
- `__VERSION__` 由 `source.define` 注入（`src/globals.d.ts` 声明），测试侧由 `vitest.config.mts` 注入同值

## 测试约定

- React 19 + `@testing-library/react` 16：`act()` 必须 `await`，断言渲染结果用 `waitFor` / `findBy*`
- 测试内的 `api` mock 参数类型要对齐 `CrudApi`（`id` 是 `CrudId = string | number`），否则 `tsc --noEmit` 会因逆变报错
- `vitest.setup.ts` 补 jsdom 缺的 `ResizeObserver` 与 `matchMedia`（antd Tooltip / Popconfirm / Grid 需要）
- 断言以 role / text 为主，不要锁 antd 内部 class；antd v6 的 DOM 与 a11y 结构会变

## 文档站与 PWA

- `rspress.config.ts` 在仓库根（Rspress CLI 默认发现），`root` 指向 `__sites__/`
- 页面顺序由 `__sites__/_meta.json` 控制；`README.md`、`llms.txt` 与 `__sites__/*.mdx` 必须与真实导出一致
- **alias 必须精确匹配到 `src/index.tsx`**（key 末尾带 `$`）：指向 `src` 目录会让 rspack 在解析 `export { default } from` 重导出时 panic（`should be ESMExportImportedSpecifierDependency`）
- `__sites__/public/sw.js` + `_pwa-update.tsx` 提供 PWA 更新提示；SW 不调 `skipWaiting()`，由 `@jswork/react-pwa-promotion/native` 在用户确认后发 `SKIP_WAITING`
- GitHub Actions 用官方 Pages artifact 部署（`DOC_BASE=/antd-form-schema-crud/`），不建 `gh-pages` 分支

## 约定

- 包管理器：**pnpm**，锁文件入库，CI 使用 `--frozen-lockfile`
- 表单禁用统一走 `meta.disabled`：`@jswork/antd-form-schema` 的字段级 disabled 只认 schema，antd `Form` 的 `disabled` 属性不会传到内置 widget
- 加载下一个记录时不清空 `record`（`useRecordLoader` 只更新 `loadState`），表单常驻 + 禁用，卡片不再用 `loading` 骨架
- `docs/requirements/**`、`docs/superpowers/**` 是内部需求与设计记录，不进文档站
- 发版由用户自己执行；代码改动本地 commit（英文 message），不 push
