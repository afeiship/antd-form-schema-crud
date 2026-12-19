import { useMemo } from 'react';
import { Button, DatePicker, Input, Space, Tag, Typography } from 'antd';
import { SchemaCrudList } from '@jswork/antd-form-schema-crud';
import type { PostRecord } from './mock';
import { createMockApi, postListPresets, postSchema } from './mock';
import { Stage } from './stage';

interface QueryShape {
  keywords?: string;
  status?: string;
  range?: unknown;
}

function QuerySlotsDemoInner() {
  const api = useMemo(() => createMockApi(), []);

  return (
    <>
      <SchemaCrudList<PostRecord, QueryShape>
        api={api}
        schema={postSchema}
        title="文章"
        fields={['title', 'status', 'published_at']}
        presets={postListPresets}
        pageSize={5}
        actionScope="demo-query-slots"
        keepDefaultParams={false}
        query={{
          defaultValues: { keywords: undefined, status: 'open' },
          slots: {
            // 标题左侧：一个只读的状态展示
            headerStart: ({ values }) => (
              <Tag color={values.status === 'open' ? 'blue' : 'default'}>
                {values.status === 'open' ? '进行中' : '全部状态'}
              </Tag>
            ),
            // 标题右侧：输入即改值，回车才请求（setValues 默认回第 1 页）
            headerEnd: ({ values, setValues, reset, loading }) => (
              <Space wrap>
                <Input.Search
                  allowClear
                  size="small"
                  placeholder="搜索标题"
                  disabled={loading}
                  value={(values.keywords as string) ?? ''}
                  onChange={(event) => setValues({ keywords: event.target.value.trim() || undefined })}
                />
                <Button size="small" onClick={() => reset()}>
                  重置
                </Button>
              </Space>
            ),
            // Card 内容顶部：一个不参与筛选、只写入 values 的控件
            body: ({ values, setValues }) => (
              <Space style={{ marginBottom: 8 }}>
                <DatePicker.RangePicker
                  size="small"
                  value={(values.range as any) ?? null}
                  onChange={(range) => setValues({ range }, { resetPage: false })}
                />
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  日期只写进 values，不参与请求过滤
                </Typography.Text>
              </Space>
            ),
          },
        }}
      />

      <div className="demo-hint">
        三个 slot 都拿到 <code>{'{ values, setValues, reset, loading }'}</code>；默认值来自{' '}
        <code>query.defaultValues</code>（这里是 status=open）。改查询值默认回第 1 页，日期那格用{' '}
        <code>{'{ resetPage: false }'}</code> 保留当前页。
      </div>
    </>
  );
}

export function QuerySlotsDemo() {
  return (
    <Stage minHeight={420} label="query.slots">
      <QuerySlotsDemoInner />
    </Stage>
  );
}
