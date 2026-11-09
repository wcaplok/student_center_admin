import React from 'react';
import { Card, Form, Input, Button, Select, DatePicker, InputNumber, Upload, Space, message, Divider } from 'antd';
import {  InboxOutlined } from '@ant-design/icons';
import type { RouteConfig } from '@/types/route';
import type { UploadFile } from 'antd/es/upload/interface';

export const routeConfig: RouteConfig = {
    title: 'route.form.advanced',
    // icon: <FormOutlined />,
    layout: true,

    sort: 3
};

const { Option } = Select;
const { RangePicker } = DatePicker;
const { TextArea } = Input;

interface AdvancedFormValues {
    name: string;
    url: string;
    owner: string;
    approver: string[];
    dateRange: [Date, Date];
    type: string;
    category: string[];
    visibility: string;
    description: string;
    visitors: number;
    attachments: UploadFile[];
}

const AdvancedForm: React.FC = () => {
    const [form] = Form.useForm<AdvancedFormValues>();

    const onFinish = async (values: AdvancedFormValues) => {
        try {
            console.log('Form values:', values);
            message.success('Submitted successfully!');
        } catch (error) {
            message.error('Submission failed. Please try again!');
        }
    };

    return (
        <div >
            <Card title="Advanced Form" className="shadow-md">
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    className="max-w-4xl mx-auto"
                >
                    {/* 基本信息 */}
                    <Divider orientation="left">Basic Information</Divider>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Form.Item
                            label="Project Name"
                            name="name"
                            rules={[{ required: true, message: 'Enter the project name' }]}
                        >
                            <Input placeholder="Enter the project name" />
                        </Form.Item>

                        <Form.Item
                            label="Project URL"
                            name="url"
                            rules={[
                                { required: true, message: 'Enter the project URL' },
                                { type: 'url', message: 'Enter a valid URL' }
                            ]}
                        >
                            <Input placeholder="Enter the project URL" />
                        </Form.Item>

                        <Form.Item
                            label="Project Owner"
                            name="owner"
                            rules={[{ required: true, message: 'Select a project owner' }]}
                        >
                            <Select placeholder="Select a project owner">
                                <Option value="user1">User 1</Option>
                                <Option value="user2">User 2</Option>
                                <Option value="user3">User 3</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            label="Approver"
                            name="approver"
                            rules={[{ required: true, message: 'Select an approver' }]}
                        >
                            <Select mode="multiple" placeholder="Select an approver">
                                <Option value="approver1">Approver 1</Option>
                                <Option value="approver2">Approver 2</Option>
                                <Option value="approver3">Approver 3</Option>
                            </Select>
                        </Form.Item>
                    </div>

                    {/* 项目配置 */}
                    <Divider orientation="left">Project Settings</Divider>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Form.Item
                            label="Date Range"
                            name="dateRange"
                            rules={[{ required: true, message: 'Select a date range' }]}
                        >
                            <RangePicker className="w-full" />
                        </Form.Item>

                        <Form.Item
                            label="Project Type"
                            name="type"
                            rules={[{ required: true, message: 'Select a project type' }]}
                        >
                            <Select placeholder="Select a project type">
                                <Option value="internal">Internal Project</Option>
                                <Option value="external">External Project</Option>
                                <Option value="cooperation">Collaborative Project</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            label="Project Category"
                            name="category"
                            rules={[{ required: true, message: 'Select a project category' }]}
                        >
                            <Select mode="multiple" placeholder="Select a project category">
                                <Option value="technology">Technology</Option>
                                <Option value="marketing">Marketing</Option>
                                <Option value="operation">Operations</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            label="Visibility"
                            name="visibility"
                            rules={[{ required: true, message: 'Select visibility' }]}
                        >
                            <Select placeholder="Select visibility">
                                <Option value="public">Public</Option>
                                <Option value="private">Private</Option>
                                <Option value="custom">Custom</Option>
                            </Select>
                        </Form.Item>
                    </div>

                    {/* 项目描述 */}
                    <Divider orientation="left">Project Description</Divider>
                    <Form.Item
                        label="Project Description"
                        name="description"
                        rules={[{ required: true, message: 'Enter the project description' }]}
                    >
                        <TextArea rows={4} placeholder="Enter the project description" />
                    </Form.Item>

                    <Form.Item
                        label="Visitors"
                        name="visitors"
                        rules={[{ required: true, message: 'Enter the visitor count' }]}
                    >
                        <InputNumber min={0} className="w-full" />
                    </Form.Item>

                    {/* 附件上传 */}
                    <Form.Item
                        label="Project Attachments"
                        name="attachments"
                    >
                        <Upload.Dragger
                            multiple
                            action="/api/upload"
                            listType="picture"
                            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                        >
                            <p className="ant-upload-drag-icon">
                                <InboxOutlined />
                            </p>
                            <p className="ant-upload-text">Click or drag files here to upload</p>
                            <p className="ant-upload-hint">
                                Upload one or more files. Do not upload confidential company data or prohibited files.
                            </p>
                        </Upload.Dragger>
                    </Form.Item>

                    {/* 提交按钮 */}
                    <Form.Item>
                        <Space className="w-full justify-end">
                            <Button onClick={() => form.resetFields()}>
                                Reset
                            </Button>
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

export default AdvancedForm;
