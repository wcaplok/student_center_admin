import React, { useState } from 'react';
import { Card, Tabs } from 'antd';
import Split from 'react-split';
import { BorderHorizontalOutlined, BorderVerticleOutlined, AppstoreOutlined } from '@ant-design/icons';
import './split.scss';

interface PanelProps {
  title: string;
  color: string;
  children?: React.ReactNode;
}

const Panel: React.FC<PanelProps> = ({ title, color, children }) => (
  <div className="panel" style={{ backgroundColor: color }}>
    <div className="panel-title">{title}</div>
    {children}
  </div>
);

const SplitDemo: React.FC = () => {
  const [direction, setDirection] = useState<'horizontal' | 'vertical'>('horizontal');
  const [panelCount, setPanelCount] = useState(2);

  const renderPanels = (count: number) => {
    return Array.from({ length: count }).map((_, index) => (
      <Panel
        key={index}
        title={`Panel ${index + 1}`}
        color={`hsl(${(index * 360) / count}, 70%, 95%)`}
      />
    ));
  };

  const tabItems = [
    {
      key: '1',
      label: <span><BorderHorizontalOutlined /> Basic Split</span>,
      children: (
        <Split
          className={`split-container ${direction}`}
          direction={direction}
          sizes={Array(panelCount).fill(100 / panelCount)}
          minSize={100}
          gutterSize={10}
          snapOffset={30}
        >
          {renderPanels(panelCount)}
        </Split>
      )
    },
    {
      key: '2',
      label: <span><BorderVerticleOutlined /> Nested Split</span>,
      children: (
        <Split
          className="split-container horizontal"
          sizes={[30, 70]}
          minSize={100}
          gutterSize={10}
        >
          <Panel title="Left Panel" color="#f0f5ff">
            <Split
              className="split-container-inner vertical"
              direction="vertical"
              sizes={[60, 40]}
              minSize={60}
              gutterSize={10}
            >
              <Panel title="Top Panel" color="#e6f4ff" />
              <Panel title="Bottom Panel" color="#bae0ff" />
            </Split>
          </Panel>
          <Panel title="Right Panel" color="#f6ffed">
            <Split
              className="split-container-inner horizontal"
              sizes={[50, 50]}
              minSize={100}
              gutterSize={10}
            >
              <Panel title="Right Panel 1" color="#d9f7be" />
              <Panel title="Right Panel 2" color="#b7eb8f" />
            </Split>
          </Panel>
        </Split>
      )
    },
    {
      key: '3',
      label: <span><AppstoreOutlined /> Grid Split</span>,
      children: (
        <Split
          className="split-container vertical"
          direction="vertical"
          sizes={[50, 50]}
          minSize={100}
          gutterSize={10}
        >
          <Split
            className="split-container-inner horizontal"
            sizes={[50, 50]}
            minSize={100}
            gutterSize={10}
          >
            <Panel title="Top Left Panel" color="#fff1f0" />
            <Panel title="Top Right Panel" color="#fff2e8" />
          </Split>
          <Split
            className="split-container-inner horizontal"
            sizes={[50, 50]}
            minSize={100}
            gutterSize={10}
          >
            <Panel title="Bottom Left Panel" color="#f4ffb8" />
            <Panel title="Bottom Right Panel" color="#fcffe6" />
          </Split>
        </Split>
      )
    }
  ];

  return (
    <div >
      <Card title="Split Panel Demo" className="shadow-md">
        <Tabs defaultActiveKey="1" items={tabItems} />
      </Card>
    </div>
  );
};

export default SplitDemo;

export const routeConfig = {
  title: 'route.function.split-panel',
  // icon: <BorderHorizontalOutlined />,
  layout: true,
};