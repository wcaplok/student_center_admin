import React, { useState } from 'react';
import { Button, Space, Tag, message, Modal, Dropdown, Tooltip } from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  UploadOutlined,
  MoreOutlined,
  EyeOutlined,
  DownOutlined
} from '@ant-design/icons';
import Table from '@/components/Table';
import type { TableParams, TableColumnType } from '@/components/Table/types';
import type { MenuProps } from 'antd';

interface AdvancedUser {
  id: number;
  name: string;
  department: string;
  role: string;
  email: string;
  status: 'active' | 'inactive' | 'pending';
  lastLogin: string;
  createdAt: string;
  tags: string[];
}

const AdvancedTable: React.FC = () => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<AdvancedUser[]>([
    {
      id: 1,
      name: 'John Brown',
      department: 'Engineering',
      role: 'Software Engineer',
      email: 'john@example.com',
      status: 'active',
      lastLogin: '2023-12-01 10:00:00',
      createdAt: '2023-01-01',
      tags: ['Frontend', 'React'],
    },
    // 添加更多示例数据...
  ]);

  const hasSelected = selectedRowKeys.length > 0;

  // 状态映射
  const statusMap = {
    active: { text: 'Employed', color: 'success' },
    inactive: { text: 'Left', color: 'error' },
    pending: { text: 'Pending Start', color: 'warning' },
  };

  // 列定义
  const columns: TableColumnType<AdvancedUser>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
      fixed: 'left' as const,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      width: 120,
      fixed: 'left' as const,
      ellipsis: true,
      render: (text: string) => <a>{text}</a>,
    },
    {
      title: 'Department',
      dataIndex: 'department',
      ellipsis: true,
      width: 120,
      filters: [
        { text: 'Engineering', value: 'Engineering' },
        { text: 'Product', value: 'Product' },
      ],
    },
    {
      title: 'Position',
      dataIndex: 'role',
      ellipsis: {
        showTitle: false, // 不使用原生 title 属性
      },
      width: 120,
      render: (text: string) => (
        <Tooltip placement="topLeft" title={text}>
          <span>{text}</span>
        </Tooltip>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      width: 200,
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 100,
      render: (status: keyof typeof statusMap) => (
        <Tag color={statusMap[status].color}>
          {statusMap[status].text}
        </Tag>
      ),
    },
    {
      title: 'Tags',
      dataIndex: 'tags',
      width: 200,
      render: (tags: string[]) => (
        <Space wrap>
          {tags.map(tag => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: 'Last Login',
      dataIndex: 'lastLogin',
      width: 180,
      sorter: true,
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      width: 120,
      sorter: true,
    },
    {
      title: 'Actions',
      key: 'action',
      fixed: 'right' as const,
      width: 120,
      render: (_: any, record: AdvancedUser) => (
        <Dropdown menu={{ items: getActionMenuItems(record) }}>
          <Button type="link" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  // 获取操作菜单项
  const getActionMenuItems = (record: AdvancedUser): MenuProps['items'] => [
    {
      key: 'view',
      icon: <EyeOutlined />,
      label: 'View',
      onClick: () => handleView(record),
    },
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Edit',
      onClick: () => handleEdit(record),
    },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete',
      danger: true,
      onClick: () => handleDelete(record),
    },
  ];

  // 处理新建
  const handleAdd = () => {
    message.info('Create button clicked');
  };

  // 处理导入
  const handleImport = () => {
    message.info('Import button clicked');
  };

  // 处理导出
  const handleExport = () => {
    message.info('Export button clicked');
  };

  // 2. 添加工具栏按钮
  const toolbarRight = (
    <Space>
      <Button icon={<UploadOutlined />} onClick={handleImport}>Import</Button>
      <Button icon={<DownloadOutlined />} onClick={handleExport}>Export</Button>
      <Button type="primary" onClick={handleAdd}>Create</Button>
    </Space>
  );

  // 处理导出选中
  const handleExportSelected = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Select records to export');
      return;
    }
    message.success(`Export ${selectedRowKeys.length} records`);
  };

  // 处理批量删除
  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Select records to delete');
      return;
    }
    Modal.confirm({
      title: 'Confirm Bulk Deletion',
      content: `Delete the selected ${selectedRowKeys.length} records?`,
      onOk: () => {
        setDataSource(dataSource.filter(item => !selectedRowKeys.includes(item.id)));
        setSelectedRowKeys([]);
        message.success('Records deleted successfully');
      },
    });
  };

  // 批量操作菜单
  const batchActionItems: MenuProps['items'] = [
    {
      key: 'export',
      icon: <DownloadOutlined />,
      label: 'Export Selected',
      onClick: handleExportSelected,
    },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Bulk Delete',
      danger: true,
      onClick: handleBatchDelete,
    },
  ];

  // 3. 批量操作工具栏
  const toolbarLeft = hasSelected ? (
    <Space>
      <span>Selected {selectedRowKeys.length} items</span>
      <Dropdown menu={{ items: batchActionItems }}>
        <Button>Bulk Actions<DownOutlined /></Button>
      </Dropdown>
    </Space>
  ) : null;

  // 模拟API请求
  const fetchData = (params: TableParams) => {
    setLoading(true);
    setTimeout(() => {
      console.log('Fetching data with params:', params);
      setLoading(false);
    }, 500);
  };

  // 处理表格变化
  const handleTableChange = (params: TableParams) => {
    fetchData(params);
  };

  // 处理查看
  const handleView = (record: AdvancedUser) => {
    Modal.info({
      title: 'User Details',
      content: (
        <div>
          <p>ID: {record.id}</p>
          <p>Name: {record.name}</p>
          <p>Department: {record.department}</p>
          <p>Position: {record.role}</p>
          <p>Email: {record.email}</p>
        </div>
      ),
    });
  };

  // 处理编辑
  const handleEdit = (record: AdvancedUser) => {
    message.info(`Edit user: ${record.name}`);
  };

  // 处理删除
  const handleDelete = (record: AdvancedUser) => {
    Modal.confirm({
      title: 'Confirm Deletion',
      content: `Delete user ${record.name}?`,
      onOk: () => {
        setDataSource(dataSource.filter(item => item.id !== record.id));
        message.success('Deleted successfully');
      },
    });
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      console.log('selectedRowKeys changed: ', newSelectedRowKeys);
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  return (
    <Table
      rowSelection={rowSelection}
      columns={columns}
      dataSource={dataSource}
    //   searchForm={searchForm}
      toolbarLeft={toolbarLeft}
      toolbarRight={toolbarRight}
      loading={loading}
      rowKey="id"
      onChange={handleTableChange}
      onRefresh={() => fetchData({})}
      cardProps={{
        title: 'Advanced Table',
      }}
      scroll={{ x: 1300 }}
    />
  );
};

export default AdvancedTable;

export const routeConfig ={
    title: 'route.table.advanced',

    sort:2,
}