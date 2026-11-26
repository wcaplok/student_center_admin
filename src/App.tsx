import viVN from 'antd/locale/vi_VN';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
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
  const { i18n } = useTranslation();
  const vietnamese = i18n.resolvedLanguage === 'vi-VN';
  useEffect(() => {
    localStorage.setItem('language', vietnamese ? 'vi-VN' : 'en-US');
    document.documentElement.lang = vietnamese ? 'vi' : 'en';
  }, [vietnamese]);
  const content = useRoutes(routes);
  return <ConfigProvider locale={vietnamese ? viVN : enUS} theme={ConfigStore.themeConfig}>
    <AntApp><Suspense fallback={<div className="academic-loading"><Spin size="large" /></div>}>{content}</Suspense></AntApp>
  </ConfigProvider>;
});
