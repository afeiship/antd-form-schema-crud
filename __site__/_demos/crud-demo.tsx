import { useMemo, useState } from 'react';
import { Button, Space, Typography } from 'antd';
import {
  SchemaCrudForm,
  SchemaCrudList,
  queryPlugins,
  useCrudListActions,
} from '@jswork/antd-form-schema-crud';
import type { CrudId, CrudRowActionHandlerContext } from '@jswork/antd-form-schema-crud';
import type { PostRecord } from './mock';
import { createMockApi, postListPresets, postSchema, resetMockDb } from './mock';
import { Stage } from './stage';

function ListToolbar({ onReset }: { onReset: () => void }) {
  // 列表页之外的按钮，靠 actionScope 拿到同一个列表实例
  const list = useCrudListActions('demo-posts');

  return (
    <div className="demo-row" style={{ marginBottom: 12 }}>
      <Button size="small" disabled={!list.ready} onClick={() => list.reload()}>
        外部 hook 刷新
      </Button>
      <Button size="small" onClick={onReset}>
        重置演示数据
      </Button>
      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
        {list.ready ? '已连接列表实例' : '等待列表挂载'}
      </Typography.Text>
    </div>
  );
}

function CrudDemoInner() {
  const api = useMemo(() => createMockApi(), []);
  const [view, setView] = useState<{ kind: 'list' } | { kind: 'form'; id?: CrudId }>({ kind: 'list' });
  const [listKey, setListKey] = useState(0);

  const backToList = () => {
    setView({ kind: 'list' });
    setListKey((key) => key + 1);
  };

  if (view.kind === 'form') {
    return (
      <SchemaCrudForm<PostRecord>
        api={api}
        schema={postSchema}
        id={view.id}
        title="文章"
        actionScope="demo-posts-form"
        onSuccess={backToList}
        onBack={() => setView({ kind: 'list' })}
      />
    );
  }

  return (
    <>
      <ListToolbar
        onReset={() => {
          resetMockDb();
          setListKey((key) => key + 1);
        }}
      />

      <SchemaCrudList<PostRecord, { keywords?: string; status?: string }>
        key={listKey}
        api={api}
        schema={postSchema}
        title="文章"
        fields={['title', 'status', 'published_at']}
        presets={postListPresets}
        pageSize={5}
        actionScope="demo-posts"
        keepDefaultParams={false}
        onCreate={() => setView({ kind: 'form' })}
        onEdit={(record) => setView({ kind: 'form', id: record.id })}
        rowActions={{
          mode: 'append',
          items: [
            {
              key: 'duplicate',
              text: '复制',
              async onClick(record: PostRecord, { reload }: CrudRowActionHandlerContext) {
                await api.create!({ ...record, id: undefined, title: `${record.title}（副本）` });
                await reload();
              },
            },
          ],
        }}
        query={{
          defaultValues: { keywords: undefined, status: undefined },
          slots: {
            headerStart: queryPlugins.status<{ status?: string }>({
              options: [
                { value: 'draft', label: '草稿' },
                { value: 'open', label: '进行中' },
                { value: 'done', label: '已完成' },
              ],
            }),
            headerEnd: queryPlugins.keywords<{ keywords?: string }>({
              placeholder: '搜索标题',
            }),
          },
        }}
      />
    </>
  );
}

export function CrudDemo() {
  return (
    <Stage minHeight={420} label="SchemaCrudList + SchemaCrudForm">
      <CrudDemoInner />
      <div className="demo-hint">
        数据在一个内存 mock 里（约 400ms 延迟）：点「新建」「编辑」「复制」，或直接删一行试试。
        <code>api</code> 换成真实请求即可，组件不用改。
      </div>
    </Stage>
  );
}
