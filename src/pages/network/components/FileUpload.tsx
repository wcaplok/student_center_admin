import React, { useState } from 'react';
import { Card, Upload, Button, Space, message, Alert, Tabs, Progress } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
// import type { UploadFile } from 'antd/es/upload/interface';
import { AxiosRequest, FetchRequest } from '@/utils/request';

interface FileUploadProps {
  axiosRequest: AxiosRequest;
  fetchRequest: FetchRequest;
}

const FileUpload: React.FC<FileUploadProps> = ({ axiosRequest, fetchRequest }) => {
  const [loading, setLoading] = useState(false);
  const [axiosProgress, setAxiosProgress] = useState(0);
  const [fetchProgress, setFetchProgress] = useState(0);

  const handleUpload = async (file: File, type: 'axios' | 'fetch') => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('file', file);

      if (type === 'axios') {
        setAxiosProgress(0);
        await axiosRequest.upload('/api/upload', formData, {
          onUploadProgress: (progress: number) => {
            const percent = Math.round(progress * 100);
            setAxiosProgress(percent);
            if (progress === 0) {
              message.loading({ content: 'Axios: Preparing upload...', key: 'axiosUpload' });
            } else {
              message.loading({
                content: `Axios: Upload progress ${percent}%`,
                key: 'axiosUpload'
              });
            }
          }
        });
        message.success({ content: 'Axios: Upload successful', key: 'axiosUpload' });
      } else {
        setFetchProgress(0);
        await fetchRequest.upload('/api/upload', formData, {
          onUploadProgress: (progress: number) => {
            const percent = Math.round(progress * 100);
            setFetchProgress(percent);
            if (progress === 0) {
              message.loading({ content: 'Fetch: Preparing upload...', key: 'fetchUpload' });
            } else {
              message.loading({
                content: `Fetch: Upload progress ${percent}%`,
                key: 'fetchUpload'
              });
            }
          }
        });
        message.success({ content: 'Fetch: Upload successful', key: 'fetchUpload' });
      }
    } catch (error) {
      const key = type === 'axios' ? 'axiosUpload' : 'fetchUpload';
      message.error({ content: `${type}: Upload failed - ${error}`, key });
      if (type === 'axios') {
        setAxiosProgress(0);
      } else {
        setFetchProgress(0);
      }
    } finally {
      setLoading(false);
    }
  };

  const tabItems = [
    {
      key: 'axios',
      label: 'Upload with Axios',
      children: (
        <Space direction="vertical" className="w-full">
          <Upload
            customRequest={({ file }) => handleUpload(file as File, 'axios')}
            showUploadList={false}
          >
            <Button
              icon={<UploadOutlined />}
              loading={loading && axiosProgress > 0 && axiosProgress < 100}
              disabled={loading && fetchProgress > 0}
            >
              Select File
            </Button>
          </Upload>
          {axiosProgress > 0 && (
            <Progress
              percent={axiosProgress}
              status={axiosProgress === 100 ? 'success' : 'active'}
              strokeColor={{
                from: '#108ee9',
                to: '#87d068',
              }}
            />
          )}
        </Space>
      )
    },
    {
      key: 'fetch',
      label: 'Upload with Fetch',
      children: (
        <Space direction="vertical" className="w-full">
          <Upload
            customRequest={({ file }) => handleUpload(file as File, 'fetch')}
            showUploadList={false}
          >
            <Button
              icon={<UploadOutlined />}
              loading={loading && fetchProgress > 0 && fetchProgress < 100}
              disabled={loading && axiosProgress > 0}
            >
              Select File
            </Button>
          </Upload>
          {fetchProgress > 0 && (
            <Progress
              percent={fetchProgress}
              status={fetchProgress === 100 ? 'success' : 'active'}
              strokeColor={{
                from: '#108ee9',
                to: '#87d068',
              }}
            />
          )}
        </Space>
      )
    }
  ];

  return (
    <Card title="File Upload Tests" className="shadow-md">
      <Space direction="vertical" className="w-full">
        <Tabs defaultActiveKey="axios" items={tabItems} />
        <Alert
          message="Upload Methods"
          description={
            <ul>
              <li>Axios: uses XMLHttpRequest to track upload progress</li>
              <li>Fetch: uses ReadableStream for streaming uploads</li>
              <li>Both methods support file type validation</li>
              <li>Both methods support canceling uploads</li>
            </ul>
          }
          type="info"
          showIcon
        />
      </Space>
    </Card>
  );
};

export default FileUpload;