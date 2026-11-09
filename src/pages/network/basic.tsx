import React from 'react';
import { Card, Button, Space, message, Alert, Row, Col, Typography } from 'antd';
import {
  ApiOutlined,
  EditOutlined,
  DeleteOutlined,
  SendOutlined,
  DownloadOutlined,
  SyncOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { AxiosRequest, FetchRequest } from '@/utils/request';
import FileUpload from './components/FileUpload';
import FileDownload from './components/FileDownload';
import TimeoutTest from './components/TimeoutTest';
import { RouteConfig } from '@/types/route';

const { Text } = Typography;

interface RequestCardProps {
  title: string;
  icon: React.ReactNode;
  description: string;
  axiosHandler: () => void;
  fetchHandler: () => void;
  type?: 'default' | 'danger';
}

const RequestCard: React.FC<RequestCardProps> = ({
  title,
  icon,
  description,
  axiosHandler,
  fetchHandler,
  type = 'default'
}) => (
  <Card
    className="shadow-sm hover:shadow-md transition-shadow duration-300"
    size="small"
  >
    <Row gutter={[16, 16]}>
      <Col span={24}>
        <Space>
          {icon}
          <Text strong>{title}</Text>
        </Space>
        <div className="mt-2 text-gray-500 text-sm">{description}</div>
      </Col>
      <Col span={24}>
        <Space className="w-full justify-end">
          <Button
            type={type === 'danger' ? 'primary' : 'default'}
            danger={type === 'danger'}
            onClick={axiosHandler}
            icon={<SendOutlined />}
          >
            Axios
          </Button>
          <Button
            type={type === 'danger' ? 'default' : 'primary'}
            ghost
            danger={type === 'danger'}
            onClick={fetchHandler}
            icon={<SendOutlined />}
          >
            Fetch
          </Button>
        </Space>
      </Col>
    </Row>
  </Card>
);

const NetworkBasic: React.FC = () => {

  // 创建实例
  const axiosRequest = new AxiosRequest();
  const fetchRequest = new FetchRequest();

  // 测试 GET 请求
  const handleGet = async (type: 'axios' | 'fetch') => {
    try {
      const api = type === 'axios' ? axiosRequest : fetchRequest;
      const response = await api.get('/api/test');
      console.log('response:', response);
      message.success({
        content: `GET request successful: ${JSON.stringify(response)}`,
        icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />
      });
    } catch (error) {
      console.log('error:', error);
    }
  };

  // 测试 POST 请求
  const handlePost = async (type: 'axios' | 'fetch') => {
    try {
      const api = type === 'axios' ? axiosRequest : fetchRequest;
      const data = {
        name: 'test',
        time: new Date().toISOString()
      };
      const response = await api.post('/api/test', data);
      message.success({
        content: `POST request successful: ${JSON.stringify(response)}`,
        icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />
      });
    } catch (error) {
      console.log('error:', error);
    }
  };

  // 测试 PUT 请求
  const handlePut = async (type: 'axios' | 'fetch') => {
    try {
      const api = type === 'axios' ? axiosRequest : fetchRequest;
      const data = {
        id: 1,
        name: 'updated test',
        time: new Date().toISOString()
      };
      const response = await api.put('/api/test/1', data);
      message.success({
        content: `PUT request successful: ${JSON.stringify(response)}`,
        icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />
      });
    } catch (error) {
      console.log('error:', error);
    }
  };

  // 测试 DELETE 请求
  const handleDelete = async (type: 'axios' | 'fetch') => {
    try {
      const api = type === 'axios' ? axiosRequest : fetchRequest;
      const response = await api.delete('/api/test/1');
      message.success({
        content: `DELETE request successful: ${JSON.stringify(response)}`,
        icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />
      });
    } catch (error) {
      console.log('error:', error);
    }
  };

  // 测试请求重试
  const handleRetry = async (type: 'axios' | 'fetch') => {
    try {
      const api = type === 'axios' ? axiosRequest : fetchRequest;
      const response = await api.get('/api/test-retry', {
        retry: 3,
        retryDelay: 1000
      });
      message.success({
        content: `Retry successful: ${JSON.stringify(response)}`,
        icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />
      });
    } catch (error) {
      console.log('error:', error);
    }
  };

  return (
    <div >
      <Space direction="vertical" size="large" className="w-full">
        {/* 基础请求测试 */}
        <Card
          title={
            <Space>
              <ApiOutlined />
              <span>Basic Request Tests</span>
            </Space>
          }
          className="shadow-md"
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={24} md={12} lg={12} xl={6}>
              <RequestCard
                title="GET Request"
                icon={<DownloadOutlined className="text-blue-500" />}
                description="Retrieve a resource (idempotent)"
                axiosHandler={() => handleGet('axios')}
                fetchHandler={() => handleGet('fetch')}
              />
            </Col>
            <Col xs={24} sm={24} md={12} lg={12} xl={6}>
              <RequestCard
                title="POST Request"
                icon={<SendOutlined className="text-green-500" />}
                description="Create a resource (non-idempotent)"
                axiosHandler={() => handlePost('axios')}
                fetchHandler={() => handlePost('fetch')}
              />
            </Col>
            <Col xs={24} sm={24} md={12} lg={12} xl={6}>
              <RequestCard
                title="PUT Request"
                icon={<EditOutlined className="text-orange-500" />}
                description="Update a resource (idempotent)"
                axiosHandler={() => handlePut('axios')}
                fetchHandler={() => handlePut('fetch')}
              />
            </Col>
            <Col xs={24} sm={24} md={12} lg={12} xl={6}>
              <RequestCard
                title="DELETE Request"
                icon={<DeleteOutlined className="text-red-500" />}
                description="Delete a resource (idempotent)"
                axiosHandler={() => handleDelete('axios')}
                fetchHandler={() => handleDelete('fetch')}
                type="danger"
              />
            </Col>
          </Row>

          <div className="mt-4">
            <Alert
              message="About RESTful APIs"
              description={
                <ul className="list-disc list-inside">
                  <li>Idempotence: repeated requests have the same effect as a single request</li>
                  <li>GET: safe and idempotent; retrieves data</li>
                  <li>POST: unsafe and non-idempotent; creates resources</li>
                  <li>PUT: unsafe and idempotent; updates resources</li>
                  <li>DELETE: unsafe and idempotent; deletes resources</li>
                </ul>
              }
              type="info"
              showIcon
            />
          </div>
        </Card>

        {/* 文件上传组件 */}
        <FileUpload axiosRequest={axiosRequest} fetchRequest={fetchRequest} />

        {/* 文件下载组件 */}
        <FileDownload axiosRequest={axiosRequest} fetchRequest={fetchRequest} />

        {/* 超时取消测试组件 */}
        <TimeoutTest />

        {/* 重试请求测试 */}
        <Card
          title={
            <Space>
              <SyncOutlined />
              <span>Retry Tests</span>
            </Space>
          }
          className="shadow-md"
        >
          <Space>
            <Button
              icon={<ApiOutlined />}
              onClick={() => handleRetry('axios')}
              type="primary"
            >
              Retry with Axios
            </Button>
            <Button
              icon={<ApiOutlined />}
              onClick={() => handleRetry('fetch')}
              type="primary"
              ghost
            >
              Retry with Fetch
            </Button>
          </Space>
        </Card>
      </Space>
    </div>
  );
};

export default NetworkBasic;

export const routeConfig: RouteConfig = {
  title: 'route.network.basic',
  icon: <ApiOutlined />,
  layout: true,

  sort: 1
};