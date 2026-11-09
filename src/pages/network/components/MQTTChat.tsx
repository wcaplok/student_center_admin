import React, { useState, useRef, useEffect } from 'react';
import { Card, Input, Button, Form, Space, List, Tag, message, Select } from 'antd';
import { createMQTT } from '@/utils/request';
import type { MQTTRequest } from '@/utils/request';

interface MQTTConfig {
  protocol: 'ws' | 'wss' | 'mqtt' | 'mqtts';
  host: string;
  port: number;
  clientId: string;
  path?: string;
  username?: string;
  password?: string;
}

const MQTTChat: React.FC = () => {
  const [form] = Form.useForm();
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<Array<{topic: string; message: string; time: string}>>([]);
  const clientRef = useRef<MQTTRequest | null>(null);

  const handleConnect = async (values: MQTTConfig) => {
    try {
      const { protocol, host, port, path, ...rest } = values;
      const url = `${protocol}://${host}:${port}${path || ''}`;

      clientRef.current = createMQTT({
        url,
        ...rest,
        onMessage: (topic, payload) => {
          setMessages(prev => [...prev, {
            topic,
            message: payload.toString(),
            time: new Date().toLocaleTimeString()
          }]);
        }
      });

      await clientRef.current.connect();
      setConnected(true);
      message.success('MQTT connected successfully');
    } catch (error) {
      message.error('MQTT connection failed');
      console.error(error);
    }
  };

  const handleDisconnect = async () => {
    try {
      await clientRef.current?.disconnect();
      setConnected(false);
      message.success('MQTT disconnected');
    } catch (error) {
      message.error('Failed to disconnect');
      console.error(error);
    }
  };

  const handleSubscribe = async (values: { topic: string }) => {
    try {
      await clientRef.current?.subscribe(values.topic);
      message.success(`Subscribed to topic: ${values.topic}`);
    } catch (error) {
      message.error('Subscription failed');
      console.error(error);
    }
  };

  const handlePublish = async (values: { topic: string; message: string }) => {
    try {
      await clientRef.current?.publish(values.topic, values.message);
      message.success('Message sent successfully');
    } catch (error) {
      message.error('Failed to send');
      console.error(error);
    }
  };

  useEffect(() => {
    return () => {
      clientRef.current?.disconnect();
    };
  }, []);

  return (
    <Card title="MQTT Messaging" className="w-full">
      <Space direction="vertical" className="w-full" size="large">
        {/* 连接配置表单 */}
        <Form
          form={form}
          onFinish={handleConnect}
          className="w-full"
          initialValues={{
            protocol: 'ws',
            host: 'broker.emqx.io',
            port: 8083,
            clientId: `client_${Math.random().toString(16).slice(2, 8)}`
          }}
        >
          {/* 连接信息配置区域 */}
          <div className="bg-gray-50 p-4 rounded-lg">
            {/* 连接地址配置 */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Form.Item name="protocol" label="Protocol" className="mb-0" rules={[{ required: true }]}>
                <Select style={{ width: 90 }} disabled={connected}>
                  <Select.Option value="ws">ws</Select.Option>
                  <Select.Option value="wss">wss</Select.Option>
                  <Select.Option value="mqtt">mqtt</Select.Option>
                  <Select.Option value="mqtts">mqtts</Select.Option>
                </Select>
              </Form.Item>
              <span className="text-gray-500">://</span>
              <Form.Item name="host" label="Host" className="mb-0" rules={[{ required: true }]}>
                <Input style={{ width: 180 }} disabled={connected} />
              </Form.Item>
              <span className="text-gray-500">:</span>
              <Form.Item name="port" label="Port" className="mb-0" rules={[{ required: true }]}>
                <Input type="number" style={{ width: 80 }} disabled={connected} />
              </Form.Item>
              <Form.Item name="path" label="Path" className="mb-0">
                <Input style={{ width: 100 }} disabled={connected} placeholder="/mqtt" />
              </Form.Item>
            </div>

            {/* 认证信息配置 */}
            <div className="flex flex-wrap items-center gap-4">
              <Form.Item name="clientId" label="Client ID" className="mb-0" rules={[{ required: true }]}>
                <Input style={{ width: 160 }} disabled={connected} />
              </Form.Item>
              <Form.Item name="username" label="Username" className="mb-0">
                <Input style={{ width: 120 }} disabled={connected} />
              </Form.Item>
              <Form.Item name="password" label="Password" className="mb-0">
                <Input.Password style={{ width: 120 }} disabled={connected} />
              </Form.Item>
              <Form.Item className="mb-0 ml-auto">
                <Space>
                  <Button type="primary" htmlType="submit" disabled={connected}>
                    Connect
                  </Button>
                  <Button danger onClick={handleDisconnect} disabled={!connected}>
                    Disconnect
                  </Button>
                </Space>
              </Form.Item>
            </div>
          </div>
        </Form>

        {connected && (
          <div className="flex flex-col gap-4">
            {/* 订阅表单 */}
            <Form layout="inline" onFinish={handleSubscribe} className="bg-blue-50 p-3 rounded-lg">
              <Form.Item name="topic" label="Topic" rules={[{ required: true }]} className="flex-1">
                <Input placeholder="Enter a topic to subscribe to" />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit">
                  Subscribe
                </Button>
              </Form.Item>
            </Form>

            {/* 发布表单 */}
            <Form layout="inline" onFinish={handlePublish} className="bg-green-50 p-3 rounded-lg">
              <div className="flex w-full gap-4">
                <Form.Item name="topic" label="Topic" rules={[{ required: true }]} className="flex-1">
                  <Input placeholder="Enter a publish topic" />
                </Form.Item>
                <Form.Item name="message" label="Message" rules={[{ required: true }]} className="flex-1">
                  <Input.TextArea rows={1} placeholder="Enter a message to send" />
                </Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit">
                    Send
                  </Button>
                </Form.Item>
              </div>
            </Form>
          </div>
        )}

        {/* 消息列表 */}
        <Card className="w-full" size="small" title="Message History" styles={{ body: { padding: 0 } }}>
          <List
            className="h-80 overflow-auto"
            dataSource={messages}
            renderItem={item => (
              <List.Item className="px-4 hover:bg-gray-50">
                <Space>
                  <Tag color="blue">{item.time}</Tag>
                  <Tag color="green">{item.topic}</Tag>
                  <span>{item.message}</span>
                </Space>
              </List.Item>
            )}
          />
        </Card>
      </Space>
    </Card>
  );
};

export default MQTTChat;