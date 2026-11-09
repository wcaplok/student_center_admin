import React from 'react';
import { Column } from '@ant-design/plots';

const ColumnChart: React.FC = () => {
  const data = Array.from({ length: 12 }, (_, i) => ({
    month: `Month ${i + 1}`,
    value: Math.floor(Math.random() * 1000 + 200),
    type: 'Sales'
  })).concat(
    Array.from({ length: 12 }, (_, i) => ({
      month: `${i + 1}Month`,
      value: Math.floor(Math.random() * 800 + 100),
      type: 'Profit'
    }))
  );

  const config = {
    data,
    isGroup: true,
    xField: 'month',
    yField: 'value',
    seriesField: 'type',
    columnStyle: {
      radius: [4, 4, 0, 0],
    },
    label: {
      position: 'middle',
    },
    interaction: {
      type: 'active-region',
    },
  };

  return <Column {...config} />;
};

export default ColumnChart;