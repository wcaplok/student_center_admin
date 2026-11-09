import React, { useState } from 'react';
import { Card, Button, Space, message, Alert, Tabs, Progress } from 'antd';
import {
  FileTextOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  FilePdfOutlined,
  VideoCameraOutlined
} from '@ant-design/icons';
import { AxiosRequest, FetchRequest } from '@/utils/request';

// 文件类型配置
const fileTypes = [
  { label: 'Text File', value: 'txt', icon: 'FileTextOutlined' },
  { label: 'Word Document', value: 'word', icon: 'FileWordOutlined' },
  { label: 'Excel Spreadsheet', value: 'excel', icon: 'FileExcelOutlined' },
  { label: 'PowerPoint Presentation', value: 'ppt', icon: 'FilePptOutlined' },
  { label: 'PDF Document', value: 'pdf', icon: 'FilePdfOutlined' },
  { label: 'Video File', value: 'video', icon: 'VideoCameraOutlined' },
];

const Icons: Record<string, any> = {
  FileTextOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  FilePdfOutlined,
  VideoCameraOutlined
};

interface FileDownloadProps {
  axiosRequest: AxiosRequest;
  fetchRequest: FetchRequest;
}

const FileDownload: React.FC<FileDownloadProps> = ({ axiosRequest, fetchRequest }) => {
  const [loading, setLoading] = useState(false);
  const [axiosProgress, setAxiosProgress] = useState(0);
  const [fetchProgress, setFetchProgress] = useState(0);

  const handleDownload = async (type: 'axios' | 'fetch', fileType: string) => {
    try {
      setLoading(true);
      let lastProgress = 0;

      if (type === 'axios') {
        setAxiosProgress(0);
        await axiosRequest.download(`/api/download/${fileType}`, `sample.${fileType}`, {
          onDownloadProgress: (progress: number) => {
            const percent = Math.round(progress * 100);
            setAxiosProgress(percent);
            console.log(percent)
            if (progress === 0) {
              message.loading({ content: 'Axios: Preparing download...', key: 'axiosDownload' });
            } else if (percent > lastProgress) {
              lastProgress = percent;
              message.loading({
                content: `Axios: Download progress ${percent}%`,
                key: 'axiosDownload'
              });
            }
          }
        });
        message.success({ content: 'Axios: Download successful', key: 'axiosDownload' });
      } else {
        setFetchProgress(0);
        await fetchRequest.download(`/api/download/${fileType}`, `sample.${fileType}`, {
          onDownloadProgress: (progress: number) => {
            const percent = Math.round(progress * 100);
            setFetchProgress(percent);
            if (progress === 0) {
              message.loading({ content: 'Fetch: Preparing download...', key: 'fetchDownload' });
            } else if (percent > lastProgress) {
              lastProgress = percent;
              message.loading({
                content: `Fetch: Download progress ${percent}%`,
                key: 'fetchDownload'
              });
            }
          }
        });
        message.success({ content: 'Fetch: Download successful', key: 'fetchDownload' });
      }
    } catch (error) {
      const key = type === 'axios' ? 'axiosDownload' : 'fetchDownload';
      message.error({ content: `${type}: Download failed - ${error}`, key });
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
      label: 'Download with Axios',
      children: (
        <Space direction="vertical" className="w-full">
          <Space wrap>
            {fileTypes.map(fileType => (
              <Button
                key={fileType.value}
                icon={React.createElement(Icons[fileType.icon])}
                onClick={() => handleDownload('axios', fileType.value)}
                loading={loading && axiosProgress > 0 && axiosProgress < 100}
                disabled={loading && fetchProgress > 0}
              >
                Download{fileType.label}
              </Button>
            ))}
          </Space>
          {axiosProgress > 0 && (
            <div style={{ width: '100%' }}>
              <Progress
                percent={axiosProgress}
                status={axiosProgress === 100 ? 'success' : 'active'}
                strokeColor={{
                  from: '#108ee9',
                  to: '#87d068',
                }}
              />
            </div>
          )}
        </Space>
      )
    },
    {
      key: 'fetch',
      label: 'Download with Fetch',
      children: (
        <Space direction="vertical" className="w-full">
          <Space wrap>
            {fileTypes.map(fileType => (
              <Button
                key={fileType.value}
                icon={React.createElement(Icons[fileType.icon])}
                onClick={() => handleDownload('fetch', fileType.value)}
                loading={loading && fetchProgress > 0 && fetchProgress < 100}
                disabled={loading && axiosProgress > 0}
              >
                Download{fileType.label}
              </Button>
            ))}
          </Space>
          {fetchProgress > 0 && (
            <div style={{ width: '100%' }}>
              <Progress
                percent={fetchProgress}
                status={fetchProgress === 100 ? 'success' : 'active'}
                strokeColor={{
                  from: '#108ee9',
                  to: '#87d068',
                }}
              />
            </div>
          )}
        </Space>
      )
    }
  ];

  return (
    <Card title="File Download Tests" className="shadow-md">
      <Space direction="vertical" className="w-full">
        <Tabs defaultActiveKey="axios" items={tabItems} />
        <Alert
          message="Download Methods"
          description={
            <ul>
              <li>Axios: uses XMLHttpRequest with native download progress support</li>
              <li>Fetch: uses ReadableStream to track download progress</li>
              <li>Both methods support resuming and canceling downloads</li>
              <li>Both methods support custom file names and types</li>
            </ul>
          }
          type="info"
          showIcon
        />
      </Space>
    </Card>
  );
};

export default FileDownload;