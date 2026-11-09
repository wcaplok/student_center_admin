import React from 'react';
import { Tabs } from 'antd';
import type { TabsProps } from 'antd';
import BasicGallery from './components/BasicGallery';
import BlurGallery from './components/BlurGallery';
import WaterfallGallery from './components/WaterfallGallery';

const LazyImageDemo: React.FC = () => {
  const items: TabsProps['items'] = [
    {
      key: 'basic',
      label: 'Basic Lazy Loading',
      children: <BasicGallery />,
    },
    {
      key: 'blur',
      label: 'Progressive Blur Loading',
      children: <BlurGallery />,
    },
    {
      key: 'waterfall',
      label: 'Masonry Lazy Loading',
      children: <WaterfallGallery />,
    },
  ];

  return (
    <div className="p-4 bg-white min-h-full">
      <div className="mb-4">
        <h1 className="text-2xl font-bold">Image Lazy Loading Demo</h1>
        <p className="text-gray-500">Explore different image lazy loading techniques and effects</p>
      </div>
      <Tabs
        defaultActiveKey="basic"
        items={items}
        className="lazy-image-tabs"
      />
    </div>
  );
};

export default LazyImageDemo;

export const routeConfig = {
  title: 'route.function.lazy-image',
  sort: 1,
};
