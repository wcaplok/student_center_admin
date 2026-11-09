import React from 'react';
import { Card, Form, Input, Button, Select, DatePicker, Radio, Checkbox, Space, message } from 'antd';
// import { FormOutlined } from '@ant-design/icons';
import type { RouteConfig } from '@/types/route';

export const routeConfig: RouteConfig = {
    title: 'route.form.basic',
    // icon: <FormOutlined />,
    layout: true,

    sort: 1
};

const { Option } = Select;
const { TextArea } = Input;

interface BasicFormValues {
    title: string;
    description: string;
    type: string;
    urgency: string;
    deadline: Date;
    notify: boolean;
    assignee: string[];
}

const BasicForm: React.FC = () => {
    const [form] = Form.useForm<BasicFormValues>();

    const onFinish = async (values: BasicFormValues) => {
        try {
            console.log('Form values:', values);
            message.success('Form submitted successfully!');
            form.resetFields();
        } catch (error) {
            message.error('Submission failed. Please try again!');
        }
    };

    return (
        <div>
            <Card title="Basic Form" className="shadow-md">
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    className="max-w-2xl mx-auto"
                >
                    <Form.Item
                        label="Title"
                        name="title"
                        rules={[{ required: true, message: 'Enter a title' }]}
                    >
                        <Input placeholder="Enter a title" />
                    </Form.Item>

                    <Form.Item
                        label="Description"
                        name="description"
                        rules={[{ required: true, message: 'Enter a description' }]}
                    >
                        <TextArea rows={4} placeholder="Enter a description" />
                    </Form.Item>

                    <Form.Item
                        label="Type"
                        name="type"
                        rules={[{ required: true, message: 'Select a type' }]}
                    >
                        <Select placeholder="Select a type">
                            <Option value="feature">Feature Request</Option>
                            <Option value="bug">Bug Fix</Option>
                            <Option value="optimization">Improvement</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        label="Priority"
                        name="urgency"
                        rules={[{ required: true, message: 'Select a priority' }]}
                    >
                        <Radio.Group>
                            <Radio value="low">Low</Radio>
                            <Radio value="medium">Medium</Radio>
                            <Radio value="high">High</Radio>
                        </Radio.Group>
                    </Form.Item>

                    <Form.Item
                        label="Due Date"
                        name="deadline"
                        rules={[{ required: true, message: 'Select a due date' }]}
                    >
                        <DatePicker className="w-full" />
                    </Form.Item>

                    <Form.Item
                        label="Assigned To"
                        name="assignee"
                        rules={[{ required: true, message: 'Select an assignee' }]}
                    >
                        <Select mode="multiple" placeholder="Select an assignee">
                            <Option value="user1">User 1</Option>
                            <Option value="user2">User 2</Option>
                            <Option value="user3">User 3</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="notify"
                        valuePropName="checked"
                    >
                        <Checkbox>Notify me when completed</Checkbox>
                    </Form.Item>

                    <Form.Item>
                        <Space className="w-full justify-end">
                            <Button onClick={() => form.resetFields()}>Reset</Button>
                            <Button type="primary" htmlType="submit">
                                Submit
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default BasicForm;