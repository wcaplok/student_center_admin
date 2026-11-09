import React, { useState } from 'react';
import { Card, Button, Space, message, Alert, InputNumber } from 'antd';
import { ClockCircleOutlined, StopOutlined } from '@ant-design/icons';
import { AxiosRequest, FetchRequest } from '@/utils/request';

interface TimeoutResponse {
  message: string;
  time: string;
}

interface TimeoutTestProps {
  title?: string;
}

const TimeoutTest: React.FC<TimeoutTestProps> = ({ title = 'Timeout and Cancellation Tests' }) => {
  const [loading, setLoading] = useState(false);
  const [delay, setDelay] = useState(5000);
  const abortController = React.useRef<AbortController | null>(null);

  const handleTest = async (type: 'axios' | 'fetch') => {
    try {
      setLoading(true);
      abortController.current = new AbortController();

      const config = {
        timeout: 3000, // 3秒超时
        signal: abortController.current.signal
      };

      if (type === 'axios') {
        const request = new AxiosRequest();
        const response = await request.get<TimeoutResponse>(`/api/test-timeout?delay=${delay}`, config);
        message.success(`Axios request successful: ${response.message}`);
      } else {
        const request = new FetchRequest();
        const response = await request.get<TimeoutResponse>(`/api/test-timeout?delay=${delay}`, config);
        message.success(`Fetch request successful: ${response.message}`);
      }
    } catch (err: any) {
      if (err.name === 'AbortError' || err.message.includes('timeout')) {
        message.warning('Request canceled');
      } else {
        message.error(`Request failed: ${err.message}`);
      }
    } finally {
      setLoading(false);
      abortController.current = null;
    }
  };

  const handleCancel = () => {
    if (abortController.current) {
      abortController.current.abort();
      message.info('Cancellation signal sent');
    }
  };

  return (
    <Card title={title} className="shadow-md">
      <Space direction="vertical" size="large" className="w-full">
        <Alert
          message="This demo shows timeout and cancellation with Axios and Fetch"
          description={
            <ul className="mt-2">
              <li>Requests time out after 3 seconds by default</li>
              <li>You can cancel requests manually</li>
              <li>Set a server delay to test timeout behavior</li>
            </ul>
          }
          type="info"
          showIcon
        />

        <Space direction="vertical" className="w-full">
          <Space>
            <span>Server delay (ms):</span>
            <InputNumber
              min={1000}
              max={10000}
              step={1000}
              value={delay}
              onChange={(value) => setDelay(value || 5000)}
            />
          </Space>

          <Space wrap>
            <Button
              type="primary"
              icon={<ClockCircleOutlined />}
              onClick={() => handleTest('axios')}
              loading={loading}
            >
              Test Axios Timeout
            </Button>

            <Button
              type="primary"
              icon={<ClockCircleOutlined />}
              onClick={() => handleTest('fetch')}
              loading={loading}
            >
              Test Fetch Timeout
            </Button>

            <Button
              danger
              icon={<StopOutlined />}
              onClick={handleCancel}
              disabled={!loading}
            >
              Cancel Request
            </Button>
          </Space>
        </Space>
      </Space>
    </Card>
  );
};

export default TimeoutTest;