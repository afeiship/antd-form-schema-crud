# antd-form-schema-crud 重构方案（对齐 antd-form-schema）

## 1. 现状 vs 目标

| 维度 | 现状 | 目标 |
| --- | --- | --- |
| 仓库形态 | pnpm workspace（`packages/lib` + `packages/example`），根 `private: true` | 单包仓库，根即 `@jswork/antd-form-schema-crud` |
| 构建 | tsup + `@jswork/tsup-plugin-lightningcss` | rslib（`@rslib/core` + `@rsbuild/plugin-react`） |
| 声明文件 | tsup dts | `dts: { bundle: { tsconfigPath: './tsconfig.build.json' } }` + `@microsoft/api-extractor`，单文件 `dist/index.d.ts` |
| CSS | lightningcss 编译 `src/styles/index.css` → `dist/style.css` | `output.copy` 原样拷成 `dist/style.css`（CSS 无嵌套/无需降级，按原样交付最可预期） |
| 版本注入 | tsup `define: __VERSION__` | rslib `banner` 注入包元信息；`__VERSION__` 改为从 `package.json` 读取常量 |
| antd | peer `>=5`，dev 5.x | peer `>=6`，dev `antd@6` |
| React | 18 | 19（对齐 Rspress 2.x 内置 React） |
| 测试 | vitest + jsdom，`packages/lib/__tests__`（7 spec / 128 用例） | 同左，位置搬到根 `__tests__` |
| 文档 | `scripts/markdown.js` 把 `example/src/app.tsx` 注入 `README.md` | Rspress 2 站点 `__sites__`（11 页）+ GitHub Pages |
| Demo | `packages/example`（Vite + Tailwind + daisyui） | 删除，示例代码进文档页（与 antd-form-schema 一致） |

## 2. 与 antd-form-schema 的对齐点

- 单包、`type: module`、产物 `dist/index.mjs` / `dist/index.cjs` / `dist/index.d.ts` / `dist/style.css`。
- 根目录 `rspress.config.ts`（`root: __sites__`，alias 指向 `src`）、`scripts/stamp.mjs`（写 SW 指纹）、`.github/workflows/deploy-docs.yml`（Pages artifact 三段式）。
- `.release-it.json`（pnpm + t2k + build + cnpm sync + GitHub release）、`.ncurc.json`、`LICENSE.txt`、`CLAUDE.md`、`llms.txt`。

## 3. 关键决策与依据

1. **产物后缀 `.mjs` / `.cjs`**：包是 `"type": "module"`，`.cjs.js` 会被 `require()` 静默解析成空对象（已在 antd-form-schema 实测），必须用标准后缀。
2. **不覆写 `output.library.export`**：入口既有 `default` 也有大量命名导出，覆写会让命名导出丢失。原 tsup 的 `module.exports = module.exports.default` footer 也不再需要。
3. **CSS 只 copy 不编译**：`src/styles/index.css` 全是普通选择器（无 nesting），lightningcss 在此仅做 minify；copy 保留可读源码，且 `./style.css` 导出路径不变，向后兼容。
4. **`__VERSION__` 收敛进源码常量**：rslib 的 define 需要额外配置，`__VERSION__` 只在两处组件的 `version` 字段使用，改为 `import pkg from '../package.json'` 不可行（会打进产物），改用 `src/version.ts` 由构建前脚本注入不划算 —— 直接读取 `process.env.npm_package_version` 不可靠，最终方案：保留 `__VERSION__`，在 `rslib.config.ts` 的 `source.define` 里注入，测试侧由 `vitest.config.mts` 注入同值。
5. **antd 6 破坏面已知**：`FormProps` 自带语义化 `classNames`；`rc-field-form` → `@rc-component/form`；`useWatch([])` 不再触发。本包不直接持有 `useWatch`，但依赖 `@jswork/antd-form-schema`，其 1.0.4 已内置 selector 形态的 `useWatch` 兼容。
6. **依赖 `@jswork/antd-form-schema` 用 `^1.0.4`**（registry 已有，rslib 产物、antd≥5 peer 与 antd 6 兼容）。不改成 workspace/file 依赖，避免 CI 与发布链依赖本地路径。

## 4. 迁移映射

| 原路径 | 新路径 |
| --- | --- |
| `packages/lib/src/**` | `src/**` |
| `packages/lib/__tests__/**` | `__tests__/**`（`setup.ts` → 根 `vitest.setup.ts`） |
| `packages/lib/tsconfig.json` | 根 `tsconfig.json`（+ 新增 `tsconfig.build.json`） |
| `packages/lib/vitest.config.mts` | 根 `vitest.config.mts` |
| `packages/lib/tsup.config.ts` | 根 `rslib.config.ts`（删除 tsup） |
| `packages/lib/package.json` | 根 `package.json` |
| `packages/lib/README.md` | `README.md`（重写为定位 + 安装 + Quick start + 文档链接） |
| `packages/lib/llms.txt` | `llms.txt`（随文档重写） |
| `packages/example/**` | 删除，代码片段进 `__sites__` |
| `scripts/markdown.js`、`scripts/TEMPLATE.md` | 删除（被 Rspress 站点取代） |
| `pnpm-workspace.yaml` | 删除 |

## 5. 文档页面清单（`__sites__`）

| 页面 | 内容来源（现 README 章节） |
| --- | --- |
| `index.mdx` | 定位、安装、最小可用示例 |
| `list.mdx` | 列表（§列表）、fields / presets / 分页 |
| `query.mdx` | 查询区（§查询区）：slots、URL 同步、`keepDefaultParams` |
| `query-plugins.mdx` | 查询插件（§查询插件）：keywords / status / 自定义 plugin |
| `fields.mdx` | 业务字段配置（§业务字段配置） |
| `form.mdx` | 详情 / 新建 / 编辑（§详情 / 新建 / 编辑）：mode、footer、dirty 提示 |
| `actions-hook.mdx` | 外部动作 hook（§外部动作 hook）：`useCrudListActions` / `useCrudFormActions` |
| `router.mdx` | Router 分页（§Router 分页） |
| `presets.mdx` | Column presets（§Column presets） |
| `row-actions.mdx` | 行内动作（§行内动作） |
| `defaults.mdx` | Shared UI defaults / Project defaults（§两节合并） |
| `api.mdx` | Exports（§Exports）+ 类型清单 |

## 6. 执行步骤

1. `gfl start refactor/rslib-architecture -b main -y`。
2. `git mv` 搬迁 src / tests / 配置；`git rm -r packages pnpm-workspace.yaml scripts/markdown.js scripts/TEMPLATE.md`。
3. 写根 `package.json`（版本保持 `1.1.1`）、`rslib.config.ts`、`tsconfig.json`、`tsconfig.build.json`、`vitest.config.mts`、`vitest.setup.ts`；补 `.release-it.json`、`.ncurc.json`、`.npmrc`、`.gitignore`（去 `pnpm-lock.yaml`，加 `dist`/`doc_build`）、`LICENSE.txt`。
4. 升 antd 6 / React 19，改 `__VERSION__` 注入方式，跑 `typecheck` + `test`，逐个修破坏点。
5. 写 `__sites__`（12 页 + `_meta.json` + PWA 资源 + `tsconfig.json`）、`scripts/stamp.mjs`、`rspress.config.ts`、`.github/workflows/deploy-docs.yml`。
6. 重写 `README.md`、`llms.txt`、`CLAUDE.md`。
7. 干净重装验证：`pnpm install` → `typecheck` → `test` → `build` → `docs:build`。
8. 提交（英文 commit message），合 `main`。

## 7. 验收标准

- `pnpm typecheck` 覆盖 `src` + `__tests__`，零错误。
- `pnpm test` 128 用例全绿。
- `pnpm build` 产出 `dist/index.mjs`、`dist/index.cjs`、`dist/index.d.ts`、`dist/style.css`；`node -e "require('./dist/index.cjs')"` 能拿到全部导出。
- `pnpm docs:build` 产出 `doc_build/`，`sw.js` 指纹已写入。
- 文档站首页、12 个页面均可构建；GitHub Pages 部署成功后 `https://afeiship.github.io/antd-form-schema-crud/` 返回 200。

## 8. 风险

| 风险 | 处理 |
| --- | --- |
| antd 6 对 Table / Card / Popconfirm 的 DOM 与 a11y 变化导致测试断言失效 | 逐个用例改成基于 role/text 的查询；不改被测行为 |
| React 19 下 `act()` 必须 await，异步断言需 `waitFor` | 统一改 `await act(async () => {...})` |
| `@jswork/antd-form-schema@1.0.4` 在 antd 6 下的 `useWatch` 行为 | 该版本已含 selector 兼容；若仍失败，测试里显式 `waitFor` 兜底并在文档记录 |
| 删除 `packages/example` 后无可运行 demo | 文档页提供完整可复制片段；用户已接受此取舍（与 antd-form-schema 一致） |

## 9. 执行后的追加记录

- **`__VERSION__` 走 `source.define`**：`src/globals.d.ts` 保留声明，`rslib.config.ts` 的 `source.define` 与 `vitest.config.mts` 的 `define` 注入同一值，比读取 package.json 更省事且不污染产物。
- **测试 globals 需要显式类型**：`tsconfig.json` 的 `types` 必须是 `["node", "vitest/globals"]`，否则 `__tests__` 里裸用 `describe` / `it` / `expect` 全量报错。
- **依赖用 registry 的 `@jswork/antd-form-schema@^1.0.4`**（peer `>=1.0.4`）。该版本已是 rslib 产物且含 antd 6 的 `useWatch` 兼容，125 个用例在 antd 6.7.4 + React 19.3.1 下全绿，无需本地 link。
- **Rspress alias 不能指向目录**：`resolve.alias[PKG_NAME] = <repo>/src` 会让 rspack 在解析入口的 `export { default } from './components/schema-crud-form'` 时 panic（`should be ESMExportImportedSpecifierDependency`，exit 134）。改为精确匹配到 `src/index.tsx`（key 末尾加 `$`）后构建正常。
- **CJS 侧保持标准形态**：原 tsup 用 footer 把 `module.exports` 换成 default，命名导出在 CJS 下其实是丢的；rslib 默认输出 `{ default, ...named }`（22 个命名 + default，两种格式一致），README 已写明。
- **测试类型收紧**：`tsc --noEmit` 覆盖 `__tests__` 后暴露 56 个既有类型问题（`CrudId` 逆变、`query` 泛型索引、若干未使用变量），逐个用精确类型或 `as any` 修正，未改变任何被测行为。
- **文档站 12 页**：`index / list / query / query-plugins / fields / form / actions-hook / router / presets / row-actions / defaults / api`，`doc_build` 866 kB，SW 指纹 `09879717`。

## 10. 在线示例（`__sites__/_demos/`）

- `stage.tsx`：示例容器。Rspress 走 SSG，antd 组件在 Node 里没有 `matchMedia` / `ResizeObserver`，所以等 `useEffect` 挂载后才渲染真组件，服务端只输出等高占位；同时提供 `ConfigProvider(zhCN)` + `App` 与 `src/styles/index.css`。
- `mock.tsx`：内存 `CrudApi`（约 400ms 延迟）+ 一份 `FormSchema` + `ListPresets`；`resetMockDb()` 供“重置演示数据”按钮使用。详情态的 `is_sticky` 用 `viewWidget` 渲染成 Tag，演示 schema 的 view 侧扩展点。
- `crud-demo.tsx`：列表 ↔ 表单联动（新建 / 编辑 / 删除 / 复制 / 查询插件 / 外部 hook 刷新），放在首页 `在线示例`。
- `form-mode-demo.tsx`：`mode="form"` 单页形态，放在 `/form`。
- `query-slots-demo.tsx`：`headerStart` / `headerEnd` / `body` 三个 slot，放在 `/query`。
- `rspress.config.ts` 需要补 `__VERSION__` define：demo 直接引 `src`，组件里的版本宏否则在 SSG 阶段报 `__VERSION__ is not defined`。
- 文档 web 包体积从 866 kB 涨到 1.9 MB（引入了 antd），gzip 575 kB，可接受。

## 11. 加载态改造：不再整卡骨架屏

问题：切换 `id`（列表点「编辑」、`mode="form"` 切记录）时 `Card loading` 会把整张卡片换成骨架条，卡片高度骤降，观感等同于整页刷新。

- `useRecordLoader`：加载下一个记录时**不再清空** `record`，只把 `loadState` 置为 `loading`，因此切换记录过程中旧内容仍在，上下文不丢。
- `use-form-request-state`：`showForm` 从「`loadState === 'ready'` 才算渲染」改为 `!blocked`，表单常驻；`available` 仍要求 `!loading && !loadError`，保存 / 删除 / 快捷键照旧被挡住。
- `SchemaCrudFormRender`：`Card` 不再传 `loading`，改为在 `extra` 里渲染 `<Spin size="small" />` + 业务 `extra`；`aria-busy` 保留。
- `SchemaFormBody`：`Alert` 与表单不再互斥，加载失败时错误提示在表单上方，表单保留但禁用；禁用走 `meta.disabled`——`@jswork/antd-form-schema` 只认 schema 上的 `disabled`，antd `Form` 的 `disabled` 属性传不到内置 widget（已实测，`SchemaForm disabled` 无效）。
- 测试：原「record 加载时整卡骨架」用例改写为「表单常驻 + 标题转圈」与「切换记录期间字段禁用、卡片不塌」两条，126 个用例全绿；浏览器用 MutationObserver 观测确认切记录期间 `.ant-card-loading` 从未出现，`.ant-spin` 与 `input[disabled]` 都出现过。

### 11.1 保存瞬间回退旧值

现象：编辑保存后，输入框会先回到保存前的值，再跳成新值。

原因有两层，叠在一起才看得见：

1. `formKey` 里包含 `reloadVersion`，`reload()` 一调用 key 就变 → 表单立刻 remount，而这一次 remount 拿到的 `initialValues` 还是**旧 record**（加载态改成保留旧记录的副作用）→ 输入框先回旧值；等 `recordVersion` 涨了再 remount 成新值。
2. `mode` 从 `edit` 切到 `view` 时同样会 remount 一次，用的仍是旧 record。

修法：

- `formKey` 只保留 `mode:id:recordVersion`，重新请求本身不触发 remount，用户刚输入的值留在屏幕上。
- 写成功后先做乐观合并：`useCrudActions` 新增 `onSaved(values)`，`useFormRequestState` 里转成 `patchRecord(values)`，把提交值并进 record；随后 `reload()` 到达再以服务端结果覆盖。这样无论 `formMode` 停留编辑，还是默认模式切详情，都不会出现旧值帧。
- 回归测试 `never falls back to the pre-save values while the refetch is pending`：把 `show` 的第二次请求挂起，断言输入框仍是刚提交的值；把 `reloadVersion` 加回 `formKey` 后该用例立即失败，可防回归。
- 浏览器实测（40ms 轮询 `input#title.value`）：`'' → 旧标题 → 新标题`，保存后没有任何回退帧，`.ant-card-loading` 全程未出现。
