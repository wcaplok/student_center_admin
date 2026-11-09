import React, { useState } from 'react';
import { Card, Steps, Form, Input, Button, Select, Result, message } from 'antd';
// import { FormOutlined } from '@ant-design/icons';
import type { RouteConfig } from '@/types/route';

export const routeConfig: RouteConfig = {
    title: 'route.form.step',
    // icon: <FormOutlined />,
    layout: true,

    sort: 2
};

const { Option } = Select;
const { TextArea } = Input;

interface StepFormValues {
    projectName: string;
    projectDesc: string;
    projectType: string;
    teamMembers: string[];
    budget: string;
    timeline: string;
    goals: string;
    risks: string;
}

const StepForm: React.FC = () => {
    const [form] = Form.useForm<StepFormValues>();
    const [currentStep, setCurrentStep] = useState(0);
    const [formValues, setFormValues] = useState<StepFormValues>();

    const next = async () => {
        try {
            const values = await form.validateFields();
            setFormValues({ ...formValues, ...values });
            setCurrentStep(currentStep + 1);
        } catch (error) {
            console.error('Validation failed:', error);
        }
    };

    const prev = () => {
        setCurrentStep(currentStep - 1);
    };

    const onFinish = async (values: StepFormValues) => {
        const finalValues = { ...formValues, ...values };
        try {
            console.log('Form values:', finalValues);
            message.success('Project created successfully!');
            setCurrentStep(currentStep + 1);
        } catch (error) {
            message.error('Submission failed. Please try again!');
        }
    };

    const steps = [
        {
            title: 'Basic Information',
            content: (
                <Form.Item
                    label="Project Name"
                    name="projectName"
                    rules={[{ required: true, message: 'Enter the project name' }]}
                >
                    <Input placeholder="Enter the project name" />
                </Form.Item>
            ),
        },
        {
            title: 'Project Details',
            content: (
                <>
                    <Form.Item
                        label="Project Description"
                        name="projectDesc"
                        rules={[{ required: true, message: 'Enter the project description' }]}
                    >
                        <TextArea rows={4} placeholder="Enter the project description" />
                    </Form.Item>
                    <Form.Item
                        label="Project Type"
                        name="projectType"
                        rules={[{ required: true, message: 'Select a project type' }]}
                    >
                        <Select placeholder="Select a project type">
                            <Option value="development">Development Project</Option>
                            <Option value="design">Design Project</Option>
                            <Option value="research">Research Project</Option>
                        </Select>
                    </Form.Item>
                </>
            ),
        },
        {
            title: 'Team Settings',
            content: (
                <>
                    <Form.Item
                        label="Team Members"
                        name="teamMembers"
                        rules={[{ required: true, message: 'Select team members' }]}
                    >
                        <Select mode="multiple" placeholder="Select team members">
                            <Option value="member1">Member 1</Option>
                            <Option value="member2">Member 2</Option>
                            <Option value="member3">Member 3</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item
                        label="Budget Range"
                        name="budget"
                        rules={[{ required: true, message: 'Select a budget range' }]}
                    >
                        <Select placeholder="Select a budget range">
                            <Option value="low">Under 100,000</Option>
                            <Option value="medium">100,000–500,000</Option>
                            <Option value="high">Over 500,000</Option>
                        </Select>
                    </Form.Item>
                </>
            ),
        },
        {
            title: 'Project Planning',
            content: (
                <>
                    <Form.Item
                        label="Schedule"
                        name="timeline"
                        rules={[{ required: true, message: 'Enter a schedule' }]}
                    >
                        <TextArea rows={4} placeholder="Enter the project schedule" />
                    </Form.Item>
                    <Form.Item
                        label="Project Goals"
                        name="goals"
                        rules={[{ required: true, message: 'Enter project goals' }]}
                    >
                        <TextArea rows={4} placeholder="Enter project goals" />
                    </Form.Item>
                    <Form.Item
                        label="Risk Assessment"
                        name="risks"
                        rules={[{ required: true, message: 'Enter a risk assessment' }]}
                    >
                        <TextArea rows={4} placeholder="Enter a risk assessment" />
                    </Form.Item>
                </>
            ),
        },
    ];

    const renderContent = () => {
        if (currentStep === steps.length) {
            return (
                <Result
                    status="success"
                    title="Project created successfully!"
                    subTitle="You can create another project or return to the project list."
                    extra={[
                        <Button type="primary" key="new" onClick={() => {
                            setCurrentStep(0);
                            form.resetFields();
                            setFormValues(undefined);
                        }}>
                            Create New Project
                        </Button>,
                    ]}
                />
            );
        }

        return (
            <Form
                form={form}
                layout="vertical"
                className="max-w-2xl mx-auto"
                onFinish={onFinish}
            >
                {steps[currentStep].content}
                <Form.Item>
                    <div className="flex justify-between mt-8">
                        {currentStep > 0 && (
                            <Button onClick={prev}>
                                Previous
                            </Button>
                        )}
                        {currentStep < steps.length - 1 && (
                            <Button type="primary" onClick={next}>
                                Next
                            </Button>
                        )}
                        {currentStep === steps.length - 1 && (
                            <Button type="primary" htmlType="submit">
                                Submit
                            </Button>
                        )}
                    </div>
                </Form.Item>
            </Form>
        );
    };

    return (
        <div>
            <Card title="Step Form" className="shadow-md">
                <Steps current={currentStep} items={steps.map(item => ({ title: item.title }))} className="mb-8" />
                {renderContent()}
            </Card>
        </div>
    );
};

export default StepForm;
