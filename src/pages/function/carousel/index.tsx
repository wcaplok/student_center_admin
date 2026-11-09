import React from 'react';
import { Tabs, Card } from 'antd';
import Carousel3D from './components/Carousel3D';
import CardStackCarousel from './components/CardStackCarousel';
import CubeCarousel from './components/CubeCarousel';
import ParallaxCarousel from './components/ParallaxCarousel';
import BasicCarousel from './components/BasicCarousel';
import VerticalCarousel from './components/VerticalCarousel';

const CarouselPage: React.FC = () => {
  // 示例数据
  const items = [
    {
      title: "Mountain View",
      imageUrl: "https://picsum.photos/800/500?random=1",
    },
    {
      title: "Ocean Sunset",
      imageUrl: "https://picsum.photos/800/500?random=2",
    },
    {
      title: "Forest Path",
      imageUrl: "https://picsum.photos/800/500?random=3",
    },
    {
      title: "City Lights",
      imageUrl: "https://picsum.photos/800/500?random=4",
    },
    {
      title: "Desert Dunes",
      imageUrl: "https://picsum.photos/800/500?random=5",
    },
  ];

  return (
    <div>
      <Card title="Carousel Demo" className="shadow-lg">
        <Tabs
          defaultActiveKey="basic"
          items={[
            {
              key: 'basic',
              label: 'Basic Carousel',
              children: <BasicCarousel items={items} />,
            },
            {
              key: 'vertical',
              label: 'Vertical Carousel',
              children: <VerticalCarousel items={items} />,
            },
            {
              key: '3d',
              label: '3D Coverflow Carousel',
              children: <Carousel3D items={items} />,
            },
            {
              key: 'cards',
              label: 'Stacked Cards Carousel',
              children: <CardStackCarousel items={items} />,
            },
            {
              key: 'cube',
              label: 'Cube Carousel',
              children: <CubeCarousel items={items} />,
            },
            {
              key: 'parallax',
              label: 'Parallax Carousel',
              children: <ParallaxCarousel items={items} />,
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default CarouselPage;

export const routeConfig = {
  title: 'route.function.carousel',
  layout: true,
};