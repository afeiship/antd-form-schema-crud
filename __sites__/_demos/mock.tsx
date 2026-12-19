import { Tag } from 'antd';
import type {
  CrudApi,
  CrudId,
  CrudListParams,
  CrudListResult,
  FormSchema,
  ListPresets,
} from '@jswork/antd-form-schema-crud';

export type PostStatus = 'draft' | 'open' | 'done';

export interface PostRecord {
  id: number;
  title: string;
  subtitle?: string;
  status: PostStatus;
  is_sticky: boolean;
  published_at?: string;
  body?: string;
}

export const STATUS_OPTIONS: { value: PostStatus; label: string }[] = [
  { value: 'draft', label: '草稿' },
  { value: 'open', label: '进行中' },
  { value: 'done', label: '已完成' },
];

export const STATUS_TEXT: Record<PostStatus, string> = {
  draft: '草稿',
  open: '进行中',
  done: '已完成',
};

/** 详情态把布尔值渲染成中文标签：schema 里的 viewWidget 就是一个普通组件。 */
function StickyTag({ initialValue }: { initialValue?: boolean }) {
  return initialValue ? <Tag color="blue">置顶</Tag> : <Tag>普通</Tag>;
}

/** 列表和表单共用的一份 schema；字段、校验、显隐都写在这里。 */
export const postSchema: FormSchema = {
  initialValues: { status: 'draft', is_sticky: false },
  fields: [
    { key: 'title', label: '标题', widget: 'input', required: true, placeholder: '一句话说清主题' },
    { key: 'subtitle', label: '副标题', widget: 'input' },
    { key: 'status', label: '状态', widget: 'select', options: STATUS_OPTIONS },
    { key: 'published_at', label: '发布时间', widget: 'date-picker', valueType: 'string' },
    { key: 'is_sticky', label: '置顶', widget: 'switch', viewWidget: StickyTag },
    {
      key: 'body',
      label: '正文',
      widget: 'textarea',
      // 详情态让这一行跨满两列
      viewSpan: 2,
      widgetProps: { autoSize: { minRows: 3, maxRows: 6 } },
    },
  ],
};

export const postListPresets: ListPresets = {
  fields: {
    title: { title: '标题', width: 260 },
    status: { title: '状态', width: 110, align: 'center' },
    published_at: { title: '发布时间', width: 140 },
  },
};

const SEED: PostRecord[] = Array.from({ length: 13 }, (_, index) => {
  const id = index + 1;
  const status: PostStatus = (['draft', 'open', 'done'] as PostStatus[])[index % 3];
  return {
    id,
    title: `示例文章 ${id}：${['表单拆解', '列表设计', '查询小抄', '行内动作'][index % 4]}`,
    subtitle: index % 2 === 0 ? '副标题示例' : undefined,
    status,
    is_sticky: index % 5 === 0,
    published_at: `2026-12-${String((index % 9) + 1).padStart(2, '0')}`,
    body: `这是第 ${id} 条记录的正文，用来演示编辑态的数据回填。`,
  };
});

let db: PostRecord[] = SEED.map((record) => ({ ...record }));
let nextId = SEED.length + 1;

export function resetMockDb() {
  db = SEED.map((record) => ({ ...record }));
  nextId = SEED.length + 1;
}

const wait = (ms = 420) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * 一个纯内存的 CrudApi：没有后端，也没有 nx。
 * 契约就是 { index, show, create, update, destroy }，替换成真实请求时组件不用改。
 */
export function createMockApi(): CrudApi<PostRecord> {
  return {
    async index(params: CrudListParams): Promise<CrudListResult<PostRecord>> {
      await wait();
      const { page = 1, size = 10, keywords, status } = params as Record<string, any>;
      const filtered = db.filter((record) => {
        const hitKeywords = keywords ? record.title.includes(String(keywords)) : true;
        const hitStatus = status ? record.status === status : true;
        return hitKeywords && hitStatus;
      });
      const start = (Number(page) - 1) * Number(size);
      return {
        rows: filtered.slice(start, start + Number(size)),
        total: filtered.length,
      };
    },

    async show({ id }: { id: CrudId }) {
      await wait(320);
      return { ...(db.find((record) => String(record.id) === String(id)) as PostRecord) };
    },

    async create(values: Record<string, any>) {
      await wait(360);
      const record = { ...values, id: nextId++ } as PostRecord;
      db = [record, ...db];
      return record;
    },

    async update(values: Record<string, any>) {
      await wait(360);
      const id = String(values.id);
      db = db.map((record) => (String(record.id) === id ? ({ ...record, ...values } as PostRecord) : record));
      return values;
    },

    async destroy({ id }: { id: CrudId }) {
      await wait(320);
      db = db.filter((record) => String(record.id) !== String(id));
      return { ok: true };
    },
  };
}
