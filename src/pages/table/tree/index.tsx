import React, { useState } from 'react';
import { Button, Space, Tag, message, Modal, Form, Input, Radio } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import Table from '@/components/Table';
import type {  TableColumnType } from '@/components/Table/types';

interface TreeUser {
  key: string;
  id: number;
  name: string;
  age: number;
  email: string;
  status: 'active' | 'inactive';
  department?: string;
  children?: TreeUser[];
}



const TreeTable: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<TreeUser>();
  const [dataSource, setDataSource] = useState<TreeUser[]>([
    {
      key: '1',
      id: 1,
      name: 'Engineering',
      age: 0,
      email: 'tech@example.com',
      status: 'active',
      children: [
        {
          key: '1-1',
          id: 11,
          name: 'Frontend Team',
          age: 0,
          email: 'frontend@example.com',
          status: 'active',
          children: [
            {
              key: '1-1-1',
              id: 111,
              name: 'John Brown',
              age: 32,
              email: 'john@example.com',
              status: 'active',
              department: 'Frontend Team',
            },
            {
              key: '1-1-2',
              id: 112,
              name: 'Jim Green',
              age: 42,
              email: 'jim@example.com',
              status: 'inactive',
              department: 'Frontend Team',
            },
          ],
        },
        {
          key: '1-2',
          id: 12,
          name: 'Backend Team',
          age: 0,
          email: 'backend@example.com',
          status: 'active',
          children: [
            {
              key: '1-2-1',
              id: 121,
              name: 'Joe Black',
              age: 32,
              email: 'joe@example.com',
              status: 'active',
              department: 'Backend Team',
            },
          ],
        },
      ],
    },
    {
      key: '2',
      id: 2,
      name: 'Product',
      age: 0,
      email: 'product@example.com',
      status: 'active',
      children: [
        {
          key: '2-1',
          id: 21,
          name: 'Product Team',
          age: 0,
          email: 'pm@example.com',
          status: 'active',
          children: [
            {
              key: '2-1-1',
              id: 211,
              name: 'Tom Brown',
              age: 28,
              email: 'tom@example.com',
              status: 'active',
              department: 'Product Team',
            },
          ],
        },
      ],
    },
  ]);

  const showModal = (record?: TreeUser) => {
    setCurrentRecord(record);
    setModalVisible(true);
    if (record) {
      form.setFieldsValue(record);
    } else {
      form.resetFields();
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (currentRecord) {
        // 编辑现有节点
        const newData = JSON.parse(JSON.stringify(dataSource));
        const updateTreeData = (data: TreeUser[], key: string, values: Partial<TreeUser>): TreeUser[] => {
          return data.map(node => {
            if (node.key === key) {
              return { ...node, ...values };
            }
            if (node.children) {
              return { ...node, children: updateTreeData(node.children, key, values) };
            }
            return node;
          });
        };
        setDataSource(updateTreeData(newData, currentRecord.key, values));
        message.success('Updated successfully');
      } else {
        // 添加新节点
        const newId = Math.max(...dataSource.map(item => item.id)) + 1;
        const newNode: TreeUser = {
          key: `${newId}`,
          id: newId,
          name: values.name,
          age: 0,
          email: values.email,
          status: values.status,
        };
        setDataSource([...dataSource, newNode]);
        message.success('Added successfully');
      }
      setModalVisible(false);
    } catch (error) {
      console.error('Validate Failed:', error);
    }
  };

  const handleModalCancel = () => {
    setModalVisible(false);
    form.resetFields();
  };

  const handleEdit = (record: TreeUser) => {
    showModal(record);
  };

  const handleDelete = (record: TreeUser) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this?',
      content: 'Deleted data cannot be recovered',
      onOk: () => {
        const deleteNode = (data: TreeUser[], key: string): TreeUser[] => {
          return data.filter(node => {
            if (node.key === key) {
              return false;
            }
            if (node.children) {
              node.children = deleteNode(node.children, key);
            }
            return true;
          });
        };
        const newData = deleteNode(JSON.parse(JSON.stringify(dataSource)), record.key);
        setDataSource(newData);
        message.success('Deleted successfully');
      },
    });
  };

  const handleAdd = (record?: TreeUser) => {
    if (record) {
      // 添加子节点
      form.setFieldsValue({
        department: record.name,
      });
    }
    showModal();
  };

  const columns: TableColumnType<TreeUser>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
      fixed: 'left',
      hideInSearch: true,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      width: 200,
      fixed: 'left',
      valueType: 'text',
    },
    {
      title: 'Department',
      dataIndex: 'department',
      width: 120,
      hideInSearch: true,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      width: 200,
      hideInSearch: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 120,
      valueType: 'select',
      valueEnum: {
        active: { text: 'Enabled', status: 'Success' },
        inactive: { text: 'Disabled', status: 'Error' }
      },
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'default'}>
          {status === 'active' ? 'Enabled' : 'Disabled'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'action',
      fixed: 'right',
      width: 200,
      hideInSearch: true,
      render: (_: any, record: TreeUser) => (
        <Space>
          <Button
            type="link"
            icon={<PlusOutlined />}
            onClick={() => handleAdd(record)}
          >
            Add
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            Edit
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        dataSource={dataSource}
        toolbarRight={
          <Button type="primary" onClick={() => handleAdd()}>
            Create
          </Button>
        }
        loading={loading}
        cardProps={{
          title: 'Tree Table',
        }}
      />
      <Modal
        title={currentRecord ? 'Edit Node' : 'Create Node'}
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Enter a name' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Enter an email address' },
              { type: 'email', message: 'Enter a valid email address' }
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: 'Select a status' }]}
          >
            <Radio.Group buttonStyle="solid">
              <Radio.Button value="active">Enabled</Radio.Button>
              <Radio.Button value="inactive">Disabled</Radio.Button>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default TreeTable;

export const routeConfig = {
  title: 'route.table.tree',
  sort: 4,
};