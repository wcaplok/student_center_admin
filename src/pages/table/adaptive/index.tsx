import React, { useState } from 'react';
import { Tag, Tooltip } from 'antd';
import Table from '@/components/Table';
import type { TableColumnType } from '@/components/Table/types';

interface AdaptiveUser {
  id: number;
  name: string;
  description: string;
  longText: string;
  tags: string[];
  address: string;
  email: string;
  department: string;
  status: 'active' | 'inactive';
}

const AdaptiveTable: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource] = useState<AdaptiveUser[]>([
    {
      id: 1,
      name: 'John Brown',
      description: 'This long description demonstrates automatic truncation and tooltips.',
      longText: 'This is a very long sample text. Text that exceeds the column width is truncated with an ellipsis. Hover over it to read the full content. This additional text demonstrates how the table handles long descriptions and displays the complete value in a tooltip.',
      tags: ['Frontend', 'React', 'TypeScript', 'Tailwind', 'Ant Design'],
      address: '77 Gongzhuan Road, Xihu District, Hangzhou, Zhejiang',
      email: 'john.brown@example.com',
      department: 'Technology Center, Frontend Development Team',
      status: 'active',
    },
    // 添加更多示例数据...
  ]);

  const columns: TableColumnType<AdaptiveUser>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      width: 120,
      ellipsis: true,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      width: 200,
      ellipsis: {
        showTitle: false,
      },
      render: (text: string) => (
        <Tooltip placement="topLeft" title={text}>
          <div className="line-clamp-2">{text}</div>
        </Tooltip>
      ),
    },
    {
      title: 'Long Text',
      dataIndex: 'longText',
      width: 300,
      ellipsis: {
        showTitle: false,
      },
      render: (text: string) => (
        <Tooltip placement="topLeft" title={text}>
          <div className="line-clamp-3">{text}</div>
        </Tooltip>
      ),
    },
    {
      title: 'Tags',
      dataIndex: 'tags',
      width: 200,
      ellipsis: true,
      render: (tags: string[]) => (
        <Tooltip
          placement="topLeft"
          title={
            <div className="flex flex-wrap gap-1">
              {tags.map(tag => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>
          }
        >
          <div className="flex flex-wrap gap-1 overflow-hidden max-h-6">
            {tags.map(tag => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        </Tooltip>
      ),
    },
    {
      title: 'Address',
      dataIndex: 'address',
      width: 200,
      ellipsis: true,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      width: 200,
      ellipsis: true,
    },
    {
      title: 'Department',
      dataIndex: 'department',
      width: 150,
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'error'}>
          {status === 'active' ? 'Enabled' : 'Disabled'}
        </Tag>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={dataSource}
      loading={loading}
      rowKey="id"
      cardProps={{
        title: 'Adaptive Table',
      }}
      scroll={{ x: 1500 }}
    />
  );
};

export default AdaptiveTable;

export const routeConfig = {
  title: 'route.table.adaptive',
  sort: 5,
};