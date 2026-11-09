import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Space, Modal, Form, Input, Radio, message } from 'antd';
import type { TableColumnsType } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { request } from '@/utils/request';

interface DictType {
  id: number;
  code: string;
  name: string;
  status: '0' | '1';
  remark?: string;
}

const DictPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dictList, setDictList] = useState<DictType[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentDict, setCurrentDict] = useState<DictType | null>(null);
  const [form] = Form.useForm();

  const fetchDictList = async () => {
    setLoading(true);
    try {
      const res = await request.get('/api/dict');
      setDictList(res as DictType[]);
    } catch (error) {
    //   message.error('获取字典列表失败');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDictList();
  }, []);

  const columns: TableColumnsType<DictType> = [
    {
      title: 'Dictionary Code',
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: 'Dictionary Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <span className={status === '1' ? 'text-green-500' : 'text-red-500'}>
          {status === '1' ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      title: 'Notes',
      dataIndex: 'remark',
      key: 'remark',
    },
    {
      title: 'Actions',
      key: 'action',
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

  const handleAdd = () => {
    setCurrentDict(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: DictType) => {
    setCurrentDict(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (record: DictType) => {
    Modal.confirm({
      title: 'Confirm Deletion',
      content: `Delete dictionary "${record.name}"?`,
      onOk: async () => {
        try {
          await request.delete(`/api/dict/${record.id}`);
          message.success('Deleted successfully');
          fetchDictList();
        } catch (error) {
          message.error('Failed to delete');
        }
      },
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (currentDict) {
        await request.put(`/api/dict/${currentDict.id}`, values);
        message.success('Updated successfully');
      } else {
        await request.post('/api/dict', values);
        message.success('Added successfully');
      }
      setModalVisible(false);
      fetchDictList();
    } catch (error) {
      message.error('Operation failed');
    }
  };

  return (
    <div >
      <Card>
        <div className="mb-4">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            Create Dictionary
          </Button>
        </div>
        <Table
          columns={columns}
          dataSource={dictList}
          rowKey="id"
          loading={loading}
        />
      </Card>

      <Modal
        title={currentDict ? 'Edit Dictionary' : 'Create Dictionary'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="code"
            label="Dictionary Code"
            rules={[{ required: true, message: 'Enter a dictionary code' }]}
          >
            <Input placeholder="Enter a dictionary code" />
          </Form.Item>
          <Form.Item
            name="name"
            label="Dictionary Name"
            rules={[{ required: true, message: 'Enter a dictionary name' }]}
          >
            <Input placeholder="Enter a dictionary name" />
          </Form.Item>
          <Form.Item
            name="status"
            label="Status"
            initialValue="1"
          >
            <Radio.Group>
              <Radio value="1">Active</Radio>
              <Radio value="0">Inactive</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            name="remark"
            label="Notes"
          >
            <Input.TextArea placeholder="Enter notes" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DictPage;

export const routeConfig = {
  title: 'Dictionary Management',
  hidden: true,
  layout: true,
};