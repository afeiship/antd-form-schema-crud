import { useMemo, useState } from 'react';
import { Button, Space } from 'antd';
import { SchemaCrudForm } from '@jswork/antd-form-schema-crud';
import type { CrudId } from '@jswork/antd-form-schema-crud';
import { createMockApi, postSchema } from './mock';
import { Stage } from './stage';

function FormModeDemoInner() {
  const api = useMemo(() => createMockApi(), []);
  const [id, setId] = useState<CrudId | undefined>(undefined);
  const [savedAt, setSavedAt] = useState<string>('');

  return (
    <>
      <div className="demo-row" style={{ marginBottom: 12 }}>
        <Space>
          <Button size="small" type={id === undefined ? 'primary' : 'default'} onClick={() => setId(undefined)}>
            新建
          </Button>
          <Button size="small" type={id === 2 ? 'primary' : 'default'} onClick={() => setId(2)}>
            编辑 #2
          </Button>
          <Button size="small" type={id === 5 ? 'primary' : 'default'} onClick={() => setId(5)}>
            编辑 #5
          </Button>
        </Space>
      </div>

      <SchemaCrudForm
        api={api}
        schema={postSchema}
        id={id}
        mode="form"
        title="文章"
        actionScope="demo-form-mode"
        onSuccess={(event) => setSavedAt(`${event.action} · ${new Date().toLocaleTimeString()}`)}
        onBack={() => setId(undefined)}
      />

      <div className="demo-hint">
        {id === undefined ? '当前是新建：无 id + mode=&quot;form&quot;。' : `当前是编辑：id=${id}，进来即编辑态。`}
        {savedAt ? ` 最近一次成功回调：${savedAt}` : ' 保存后停留在编辑态，Cmd/Ctrl + S 也能保存。'}
      </div>
    </>
  );
}

export function FormModeDemo() {
  return (
    <Stage minHeight={380} label='SchemaCrudForm · mode="form"'>
      <FormModeDemoInner />
    </Stage>
  );
}
