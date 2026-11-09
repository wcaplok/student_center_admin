import React from 'react';
import { Table, Tag } from 'antd';
import type { TableProps } from 'antd';
import type { DataType } from '../config';

interface AntdVirtualTableProps {
  dataSource: DataType[];
  loading?: boolean;
}

const AntdVirtualTable: React.FC<AntdVirtualTableProps> = ({ dataSource, loading }) => {
  const columns: TableProps<DataType>['columns'] = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
      fixed: 'left',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      width: 120,
    },
    {
      title: 'Age',
      dataIndex: 'age',
      width: 80,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      width: 200,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'default'}>
          {status === 'active' ? 'Enabled' : 'Disabled'}
        </Tag>
      ),
    },
    {
      title: 'Tags',
      dataIndex: 'tags',
      width: 200,
      render: (tags: string[]) => (
        <>
          {tags.map(tag => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </>
      ),
    },
    {
      title: 'Department',
      dataIndex: 'department',
      width: 150,
    },
    {
      title: 'Salary',
      dataIndex: 'salary',
      width: 120,
      render: (salary: number) => `￥${salary.toLocaleString()}`,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      ellipsis: true,
      width: 200,
    },
  ];

  return (
    <Table<DataType>
      dataSource={dataSource}
      columns={columns}
      loading={loading}
      scroll={{ y: 'calc(100vh - 380px)', x: '100%' }}
      pagination={false}
      rowKey="id"
      virtual
      size="middle"
      className="virtual-table"
    />
  );
};

export default AntdVirtualTable;