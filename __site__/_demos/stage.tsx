import { useEffect, useState, type ReactNode } from 'react';
import { App as AntdApp, ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
// 库的样式只有一份，demo 里直接引源码，改动即时可见
import '../../src/styles/index.css';
import './demo.css';

interface StageProps {
  children: ReactNode;
  /** 首屏占位高度，避免 React 挂载前布局跳动 */
  minHeight?: number;
  label?: string;
}

/**
 * 文档里的在线示例容器。
 *
 * Rspress 用 SSG 渲染页面，antd 组件（Card / Table / Popconfirm）在 Node 里没有
 * matchMedia / ResizeObserver，直接 SSR 会报错。所以这里等挂载后再渲染真正的组件，
 * 服务端只输出一块等高占位。
 */
export function Stage({ children, minHeight = 160, label }: StageProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <div className="demo-stage">
      {label ? <div className="demo-stage__label">{label}</div> : null}
      {mounted ? (
        <ConfigProvider locale={zhCN}>
          <AntdApp>{children}</AntdApp>
        </ConfigProvider>
      ) : (
        <div style={{ minHeight }} />
      )}
    </div>
  );
}
