import React, { useState, useEffect } from 'react';
import { Button, Tag, Modal, Form, Input, Select, message, Space } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, LockOutlined } from '@ant-design/icons';
import Table, { TableParams } from '@/components/Table';
import type { TableColumnType } from '@/components/Table/types';
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  resetUserPassword,
  type UserType,
  type CreateUserParams,
  type UpdateUserParams,
} from '@/services/user';
import UserForm from './components/UserForm';

const UserManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [dataSource, setDataSource] = useState<UserType[]>([]);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [confirmLoading, setConfirmLoading] = useState(false);

  // 获取用户列表
  const fetchUsers = async (params = {}) => {
    try {
      setLoading(true);
      const response = await getUsers({
        current: pagination.current,
        pageSize: pagination.pageSize,
        ...params
      });
      setDataSource(response.list || []);
      setPagination({
        ...pagination,
        total: response.total
      });
    } catch (error: any) {
      message.error(error.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const columns: TableColumnType<UserType>[] = [
    {
      title: 'Username',
      dataIndex: 'username',
      key: 'username',
      width: 120,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: 180,
    },
    {
      title: 'Role',
      dataIndex: 'roles',
      key: 'roles',
      width: 100,
      render: (roles: string[]) => (
        <Space>
          {roles.map(role => (
            <Tag key={role} color={role === 'admin' ? 'blue' : 'default'}>
              {role === 'admin' ? 'Administrator' : 'Standard User'}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'error'}>
          {status === 'active' ? 'Enabled' : 'Disabled'}
        </Tag>
      ),
    },
    {
      title: 'Last Login',
      dataIndex: 'lastLogin',
      key: 'lastLogin',
      width: 180,
      hideInSearch: true,
    },
    {
      title: 'Actions',
      key: 'action',
      hideInSearch: true,
      width: 250,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            Edit
          </Button>
          <Button
            type="link"
            icon={<LockOutlined />}
            onClick={() => handleResetPassword(record)}
          >
            Reset Password
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  const handleAdd = () => {
    setModalTitle('Create User');
    setCurrentUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: UserType) => {
    setModalTitle('Edit User');
    setCurrentUser(record);
    form.setFieldsValue(record);  // 设置表单初始值
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: 'Confirm Deletion',
      content: 'Delete this user? This action cannot be undone.',
      okText: 'Confirm',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await deleteUser(id);
          message.success('Deleted successfully');
          fetchUsers();
        } catch (error) {
          message.error('Failed to delete');
        }
      }
    });
  };

  const handleResetPassword = async (record: UserType) => {
    Modal.confirm({
      title: 'Reset Password',
      content: `Reset the password for user "${record.username}"?`,
      onOk: async () => {
        try {
          await resetUserPassword(record.id);
          message.success('Password reset successfully');
        } catch (error: any) {
          message.error(error.message || 'Failed to reset password');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      setConfirmLoading(true);

      if (currentUser) {
        await updateUser(currentUser.id, values);
        message.success('Updated successfully');
      } else {
        await createUser(values);
        message.success('Created successfully');
      }

      setModalVisible(false);
      fetchUsers();
    } catch (error: any) {
      message.error(error.message || 'Operation failed');
    } finally {
      setConfirmLoading(false);
    }
  };

  // Modal 关闭时清理状态
  const handleModalCancel = () => {
    setModalVisible(false);
    setCurrentUser(null);
    form.resetFields();
  };

  // 处理表格变化（搜索、排序、筛选、分页）
  const handleTableChange = (params: TableParams) => {
    const newPagination = {
      current: params.pagination?.current || 1,
      pageSize: params.pagination?.pageSize || 10,
      total: params.pagination?.total || 0
    };
    setPagination(newPagination);
    fetchUsers({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
      ...params.filters
    });
  };

  return (
    <>
      <Table
        columns={columns}
        dataSource={dataSource}
        loading={loading}
        onChange={handleTableChange}
        pagination={pagination}
        toolbarRight={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Create
          </Button>
        }
        cardProps={{
          title: 'User Management',
        }}
      />

      <Modal
        title={currentUser ? 'Edit User' : 'Create User'}
        open={modalVisible}
        width={600}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        confirmLoading={confirmLoading}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'active',
            ...currentUser
          }}
        >
          <UserForm initialValues={currentUser} />
        </Form>
      </Modal>
    </>
  );
};

export default UserManagement;

export const routeConfig = {
  title: 'route.system.user',
  sort: 2,
  roles: ['admin'],
};