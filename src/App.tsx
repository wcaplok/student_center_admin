import { App as AntApp, ConfigProvider, Spin } from 'antd';
import enUS from 'antd/locale/en_US';
import { observer } from 'mobx-react-lite';
import { useRoutes } from 'react-router-dom';
import { Suspense } from 'react';
import routes from './router';
import { useStore } from './store';
import './index.css';
import './App.css';
import './academic/academic.css';
export default observer(function App() {
  const { ConfigStore } = useStore();
  const content = useRoutes(routes);
  return <ConfigProvider locale={enUS} theme={ConfigStore.themeConfig}>
    <AntApp><Suspense fallback={<div className="academic-loading"><Spin size="large" /></div>}>{content}</Suspense></AntApp>
  </ConfigProvider>;
});
