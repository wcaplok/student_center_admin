import React, { useEffect, useState } from 'react';
import { Form, Input, Select, Radio } from 'antd';
import { getRoles, type RoleType } from '@/services/role';

interface UserFormProps {
  initialValues?: any;
}

const UserForm: React.FC<UserFormProps> = ({ initialValues }) => {
  const [roles, setRoles] = useState<RoleType[]>([]);
  const [loading, setLoading] = useState(false);

  // 获取角色列表
  const fetchRoles = async () => {
    try {
      setLoading(true);
      const data = await getRoles();
      setRoles(data || []);
    } catch (error) {
      console.error('Failed to fetch roles:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  return (
    <>
      <Form.Item
        name="username"
        label="Username"
        rules={[{ required: true, message: 'Enter a username' }]}
      >
        <Input placeholder="Enter a username" />
      </Form.Item>

      <Form.Item
        name="password"
        label="Password"
        tooltip="Leave blank to use the default password: 123456"
      >
        <Input.Password placeholder="Enter a password or leave blank to use the default" />
      </Form.Item>

      <Form.Item
        name="email"
        label="Email"
        rules={[
          { type: 'email', message: 'Enter a valid email address' }
        ]}
      >
        <Input placeholder="Enter an email address (optional)" />
      </Form.Item>

      <Form.Item
        name="roles"
        label="Role"
        rules={[{ required: true, message: 'Select a role' }]}
      >
        <Select
          mode="multiple"
          placeholder="Select a role"
          loading={loading}
          options={roles.map(role => ({
            label: role.name,
            value: role.code,
            disabled: role.status === 'inactive'
          }))}
        />
      </Form.Item>

      <Form.Item
        name="status"
        label="Status"
        rules={[{ required: true, message: 'Select a status' }]}
      >
        <Radio.Group>
          <Radio value="active">Enabled</Radio>
          <Radio value="inactive">Disabled</Radio>
        </Radio.Group>
      </Form.Item>
    </>
  );
};

export default UserForm;