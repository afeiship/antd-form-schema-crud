# antd-form-schema-crud

> Ant Design resource CRUD: `SchemaCrudForm` for one record, `SchemaCrudList` for a resource list.

[![version][version-image]][version-url]
[![license][license-image]][license-url]
[![download][download-image]][download-url]

一份 `FormSchema` + 五个接口约定（`index / show / create / update / destroy`），就是完整的资源 CRUD：字段、校验、显隐来自 [`@jswork/antd-form-schema`](https://github.com/afeiship/antd-form-schema)，本库补卡片骨架、底部工具栏、查询区、分页与行内动作。

📖 完整文档：https://afeiship.github.io/antd-form-schema-crud/

文档站带三个可点的在线示例（真实组件 + 内存 mock，无后端）：首页的列表 + 表单全流程、`/form` 的 `mode="form"` 单页、`/query` 的 `query.slots` 三插槽。

## installation

```shell
pnpm add @jswork/antd-form-schema-crud @jswork/antd-form-schema antd
```

`antd`（v6+）、`@jswork/antd-form-schema`（v1.0.4+）、`@ant-design/icons`、`react` / `react-dom`（v18+）、`react-router-dom`（v6+）、`classnames` 是 peer dependencies；`@jswork/antd-form-schema` 需显式安装，避免宿主出现两份 schema 实例。

样式只有一份，引一次即可：

```tsx
import '@jswork/antd-form-schema-crud/style.css';
```

## usage

一条记录：`id` 为空进创建，有值进详情，详情里的编辑由组件内部切换。

```tsx
import { SchemaCrudForm } from '@jswork/antd-form-schema-crud';

<SchemaCrudForm
  resource="posts"
  schema={postSchema}
  id={activeId}
  title="文章"
  onSuccess={(event) => {
    if (event.action === 'create') setActiveId(event.result.id);
  }}
  onBack={() => setActiveId(undefined)}
/>;
```

一页列表：固定调用 `${resource}_index`，服务端分页，默认读写 URL 分页。

```tsx
import { SchemaCrudList } from '@jswork/antd-form-schema-crud';

<SchemaCrudList
  resource="posts"
  schema={postSchema}
  title="文章"
  presets={postListPresets}
  onCreate={() => navigate('/posts/new')}
  onEdit={(record) => navigate(`/posts/${record.id}/edit`)}
/>;
```

```ts
posts_index({ page, size, ...params }) // => { rows, total }
```

## key features

- **一份 schema 走三个态**：新建 / 编辑 / 详情共用 `schema`，差异用 `viewFields`、`fields` 收窄，不复制字段定义
- **查询区只有 `query.slots`**：`before` / `headerStart` / `headerEnd` / `body` 四个插槽，值、页码回退、URL 同步由列表负责；内置 `queryPlugins.keywords` / `status`，也可 `defineQueryPlugin` 自定义
- **外部动作 hook**：`useCrudListActions` / `useCrudFormActions` 按 `actionScope` 拿到 `reload` / `submit` / `remove`，不用 ref、不用 window 事件
- **行内动作声明式组合**：`rowActions={{ mode, items }}`，支持 `href` / `onClick` / `render` / `confirm` / `builtin`
- **三层全局默认**：`configureSchemaCrud`（卡片密度）、`configureSchemaCrudForm`、`configureSchemaCrudList`（请求与响应 key）
- **快捷键**：新建 / 编辑支持 `Cmd+S` / `Ctrl+S` 保存，并拦截浏览器保存网页
- **切换记录不塌页**：加载下一个 `id` 时表单结构留在原地、字段置灰，只在标题右侧转一个小 `Spin`，不再整卡骨架屏

## development

```shell
pnpm install
pnpm typecheck    # src + __tests__
pnpm test         # vitest (jsdom + Testing Library)
pnpm build        # rslib → dist/
pnpm docs:dev     # Rspress 文档站
pnpm docs:build   # → doc_build/（写入 SW 构建指纹）
pnpm release      # release-it
```

## module formats

- ESM `dist/index.mjs` / CJS `dist/index.cjs` / 单文件声明 `dist/index.d.ts` / 样式 `dist/style.css`
- 包是 `"type": "module"`，CJS 产物用 `.cjs` 后缀：`.cjs.js` 在 `type: module` 下被 `require()` 会静默拿到空对象
- CJS 侧保留标准形态：`require(pkg)` 拿到 `{ default, SchemaCrudForm, SchemaCrudList, ... }`，默认导出与全部命名导出都在
- `react` / `react-dom` / `antd` / `@jswork/antd-form-schema` 等由 peerDependencies 自动 external，不会重复打进产物

## license

Code released under [the MIT license](https://github.com/afeiship/antd-form-schema-crud/blob/main/LICENSE.txt).

[version-image]: https://img.shields.io/npm/v/@jswork/antd-form-schema-crud
[version-url]: https://npmjs.org/package/@jswork/antd-form-schema-crud

[license-image]: https://img.shields.io/npm/l/@jswork/antd-form-schema-crud
[license-url]: https://github.com/afeiship/antd-form-schema-crud/blob/main/LICENSE.txt

[download-image]: https://img.shields.io/npm/dm/@jswork/antd-form-schema-crud
[download-url]: https://www.npmjs.com/package/@jswork/antd-form-schema-crud
