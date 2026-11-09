import React from 'react';
import { Row, Col, Card, Statistic } from 'antd';
import {
  Line, Column, Pie, Area, DualAxes,
  Gauge, Rose, Radar, Funnel,
  Scatter, Heatmap, WordCloud,
  Waterfall, Violin,
  Bullet, RadialBar,
  Sankey, BidirectionalBar
} from '@ant-design/plots';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import LineChart from './components/LineChart';
import ColumnChart from './components/ColumnChart';
import MultiChart from './components/MultiChart';

const ChartsPage: React.FC = () => {
  // 散点图数据
  const scatterData = Array.from({ length: 50 }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 20 + 5,
    type: ['Type A', 'Type B', 'Type C'][Math.floor(Math.random() * 3)]
  }));

  // 热力图数据
  const heatmapData = Array.from({ length: 7 }, (_, i) =>
    Array.from({ length: 24 }, (_, j) => ({
      hour: `${j}:00`,
      day: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i],
      value: Math.floor(Math.random() * 100)
    }))
  ).flat();

  // 词云图数据
  const wordCloudData = [
    { word: 'React', weight: 30 },
    { word: 'Vue', weight: 25 },
    { word: 'Angular', weight: 20 },
    { word: 'JavaScript', weight: 35 },
    { word: 'TypeScript', weight: 28 },
    // ... 更多数据
  ];

  // 新增仪表盘数据
  const gaugeData = {
    percent: 0.75,
    range: { color: 'l(0) 0:#B8E1FF 1:#3D76DD' },
  };

  // 新增漏斗图数据
  const funnelData = [
    { stage: 'Views', value: 1000 },
    { stage: 'Clicks', value: 800 },
    { stage: 'Add to Cart', value: 600 },
    { stage: 'Place Order', value: 400 },
    { stage: 'Payment', value: 200 },
  ];

  // 新增玫瑰图数据
  const roseData = [
    { type: 'Category A', value: 27 },
    { type: 'Category B', value: 25 },
    { type: 'Category C', value: 18 },
    { type: 'Category D', value: 15 },
    { type: 'Category E', value: 10 },
  ];

  // 新增树图数据
  const treeMapData = {
    name: 'Total',
    children: [
      {
        name: 'Category 1',
        value: 560,
        children: [
          { name: 'Item 1', value: 280 },
          { name: 'Item 2', value: 180 },
          { name: 'Item 3', value: 100 },
        ],
      },
      {
        name: 'Category 2',
        value: 440,
        children: [
          { name: 'Item 4', value: 230 },
          { name: 'Item 5', value: 210 },
        ],
      },
      // ... 更多数据
    ],
  };

  // 新增桑基图数据
  const sankeyData = {
    nodes: [
      { id: '0', name: 'Start' },
      { id: '1', name: 'Node 1' },
      { id: '2', name: 'Node 2' },
      { id: '3', name: 'Node 3' },
      { id: '4', name: 'End' },
    ],
    edges: [
      { source: '0', target: '1', value: 5 },
      { source: '0', target: '2', value: 3 },
      { source: '1', target: '3', value: 4 },
      { source: '2', target: '3', value: 2 },
      { source: '3', target: '4', value: 6 },
    ],
  };

  // 新增子弹图数据
  const bulletData = [
    {
      title: 'Metric 1',
      ranges: [40, 70, 100],
      measures: [80],
      target: 85,
    },
    {
      title: 'Metric 2',
      ranges: [20, 50, 100],
      measures: [60],
      target: 70,
    },
  ];

  // 漏斗图配置
  const funnelConfig = {
    data: funnelData,
    xField: 'stage',
    yField: 'value',
    shape: 'pyramid',
  };

  // 仪表盘配置
  const gaugeConfig = {
    percent: 0.75,
    range: {
      color: 'l(0) 0:#B8E1FF 1:#3D76DD',
    },
    indicator: {
      pointer: {
        style: {
          stroke: '#D0D0D0',
        },
      },
      pin: {
        style: {
          stroke: '#D0D0D0',
        },
      },
    },
    statistic: {
      content: {
        style: {
          fontSize: '36px',
          lineHeight: '36px',
        },
      },
    },
  };

  return (
    <div className="p-4 bg-gray-50">
      {/* 主要图表区域 */}
      <Row gutter={[16, 16]}>
        <Col span={16}>
          <Card title="Sales Trends" bordered={false}>
            <LineChart />
          </Card>
        </Col>
        <Col span={8}>
          <Card title="Conversion Funnel" bordered={false}>
            <Funnel {...funnelConfig} />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Data Flow" bordered={false}>
            <Sankey
              data={sankeyData}
              nodePaddingRatio={0.03}
              nodeWidth={0.008}
              nodeDraggable={true}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Rose Chart" bordered={false}>
            <Rose
              data={roseData}
              xField="type"
              yField="value"
              seriesField="type"
              radius={0.9}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Goal Completion" bordered={false}>
            <Bullet
              data={bulletData}
              measureField="measures"
              rangeField="ranges"
              targetField="target"
              xField="title"
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Bidirectional Comparison" bordered={false}>
            <BidirectionalBar
              data={[
                { country: 'China', '2020': 100, '2021': 120 },
                { country: 'United States', '2020': 90, '2021': 110 },
                { country: 'United Kingdom', '2020': 80, '2021': 95 },
              ]}
              xField="country"
              yField={['2020', '2021']}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card title="Radial Progress" bordered={false}>
            <RadialBar
              data={[
                { name: 'Metric 1', star: 80 },
                { name: 'Metric 2', star: 60 },
                { name: 'Metric 3', star: 40 },
              ]}
              xField="name"
              yField="star"
              maxAngle={350}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card title="Waterfall Chart" bordered={false}>
            <Waterfall
              data={[
                { type: 'Opening Balance', value: 100 },
                { type: 'Income', value: 60 },
                { type: 'Expenses', value: -30 },
                { type: 'Closing Balance', value: 130 },
              ]}
              xField="type"
              yField="value"
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card title="Violin Plot" bordered={false}>
            <Violin
              data={[
                { x: 'Category 1', y: 1.2 },
                { x: 'Category 1', y: 2.3 },
                { x: 'Category 2', y: 3.1 },
                { x: 'Category 2', y: 1.8 },
              ]}
              xField="x"
              yField="y"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ChartsPage;

export const routeConfig = {
  title: 'route.function.charts',
  layout: true,
};