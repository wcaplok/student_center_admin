import React, { useState } from 'react';
import { Form, Input, InputNumber, Select, Button, Space, Tag, message, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined, SaveOutlined, CloseOutlined } from '@ant-design/icons';
import Table from '@/components/Table';
import type {  TableColumnType } from '@/components/Table/types';

interface EditableUser {
  id: number;
  name: string;
  age: number;
  email: string;
  status: 'active' | 'inactive';
}

interface EditableCellProps {
  editing: boolean;
  dataIndex: keyof EditableUser;
  title: string;
  record: EditableUser;
  children: React.ReactNode;
}

const EditableCell: React.FC<EditableCellProps> = ({
  editing,
  dataIndex,
  title,
  record,
  children,
  ...restProps
}) => {
  const inputNode = (() => {
    switch (dataIndex) {
      case 'age':
        return <InputNumber min={1} max={120} />;
      case 'status':
        return (
          <Select>
            <Select.Option value="active">Enabled</Select.Option>
            <Select.Option value="inactive">Disabled</Select.Option>
          </Select>
        );
      default:
        return <Input />;
    }
  })();

  return (
    <td {...restProps}>
      {editing ? (
        <Form.Item
          name={dataIndex}
          style={{ margin: 0 }}
          rules={[
            {
              required: true,
              message: `Please enter ${title}!`,
            },
          ]}
        >
          {inputNode}
        </Form.Item>
      ) : (
        children
      )}
    </td>
  );
};

const EditableTable: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<EditableUser[]>([
    { id: 1, name: 'John Brown', age: 32, email: 'john@example.com', status: 'active' },
    { id: 2, name: 'Jim Green', age: 42, email: 'jim@example.com', status: 'inactive' },
    { id: 3, name: 'Joe Black', age: 32, email: 'joe@example.com', status: 'active' },
  ]);
  const [editingKey, setEditingKey] = useState<number>();

  const isEditing = (record: EditableUser) => record.id === editingKey;

  const edit = (record: EditableUser) => {
    form.setFieldsValue({ ...record });
    setEditingKey(record.id);
  };

  const cancel = () => {
    setEditingKey(undefined);
  };

  const save = async (key: number) => {
    try {
      const row = await form.validateFields();
      const newData = [...dataSource];
      const index = newData.findIndex(item => key === item.id);
      if (index > -1) {
        const item = newData[index];
        newData.splice(index, 1, {
          ...item,
          ...row,
        });
        setDataSource(newData);
        setEditingKey(undefined);
        message.success('Saved successfully');
      }
    } catch (errInfo) {
      console.log('Validate Failed:', errInfo);
      message.error('Validation failed');
    }
  };

  const handleDelete = (record: EditableUser) => {
    setDataSource(dataSource.filter(item => item.id !== record.id));
    message.success('Deleted successfully');
  };

  const handleAdd = () => {
    const newId = Math.max(...dataSource.map(item => item.id)) + 1;
    const newRecord: EditableUser = {
      id: newId,
      name: `User${newId}`,
      age: 25,
      email: `user${newId}@example.com`,
      status: 'active',
    };
    setDataSource([...dataSource, newRecord]);
    edit(newRecord);
  };

  const columns: TableColumnType<EditableUser>[] = [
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
      width: 120,
      valueType: 'text',
      render: (text: string, record: EditableUser) => {
        const editable = isEditing(record);
        return <EditableCell
          editing={editable}
          dataIndex="name"
          title="Name"
          record={record}
        >
          {text}
        </EditableCell>;
      }
    },
    {
      title: 'Age',
      dataIndex: 'age',
      width: 100,
      hideInSearch: true,
      render: (text: number, record: EditableUser) => {
        const editable = isEditing(record);
        return <EditableCell
          editing={editable}
          dataIndex="age"
          title="Age"
          record={record}
        >
          {text}
        </EditableCell>;
      }
    },
    {
      title: 'Email',
      dataIndex: 'email',
      width: 200,
      hideInSearch: true,
      render: (text: string, record: EditableUser) => {
        const editable = isEditing(record);
        return <EditableCell
          editing={editable}
          dataIndex="email"
          title="Email"
          record={record}
        >
          {text}
        </EditableCell>;
      }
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
      render: (text: string, record: EditableUser) => {
        const editable = isEditing(record);
        return editable ? (
          <EditableCell
            editing={editable}
            dataIndex="status"
            title="Status"
            record={record}
          >
            {text}
          </EditableCell>
        ) : (
          <Tag color={text === 'active' ? 'success' : 'default'}>
            {text === 'active' ? 'Enabled' : 'Disabled'}
          </Tag>
        );
      }
    },
    {
      title: 'Actions',
      key: 'action',
      fixed: 'right',
      width: 200,
      hideInSearch: true,
      render: (_: any, record: EditableUser) => {
        const editable = isEditing(record);
        return editable ? (
          <Space>
            <Button
              type="link"
              icon={<SaveOutlined />}
              onClick={() => save(record.id)}
            >
              Save
            </Button>
            <Button
              type="link"
              icon={<CloseOutlined />}
              onClick={cancel}
            >
              Cancel
            </Button>
          </Space>
        ) : (
          <Space>
            <Button
              type="link"
              disabled={!!editingKey}
              icon={<EditOutlined />}
              onClick={() => edit(record)}
            >
              Edit
            </Button>
            <Popconfirm
              title="Are you sure you want to delete this?"
              onConfirm={() => handleDelete(record)}
            >
              <Button
                type="link"
                danger
                icon={<DeleteOutlined />}
                disabled={!!editingKey}
              >
                Delete
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <Form form={form} component={false}>
      <Table
        columns={columns}
        dataSource={dataSource}
        toolbarRight={
          <Button type="primary" onClick={handleAdd} disabled={!!editingKey}>
            Create
          </Button>
        }
        loading={loading}
        cardProps={{
          title: 'Editable Table',
        }}
      />
    </Form>
  );
};

export default EditableTable;

export const routeConfig = {
  title: 'route.table.editable',
  sort: 2,
};