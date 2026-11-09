import React, { useState, useRef, useEffect } from 'react';
import { Card, Button, Space, message, Radio } from 'antd';
import {
  SendOutlined,
  StopOutlined,
  LoadingOutlined,
  RobotOutlined
} from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { fetchRequest } from '@/utils/request';

interface StreamChatProps {
  title?: string;
}

type StreamMethod = 'fetch' | 'eventSource';

const StreamChat: React.FC<StreamChatProps> = ({ title = 'Streaming Response Test' }) => {
  const [streamContent, setStreamContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [method, setMethod] = useState<StreamMethod>('fetch');
  const abortControllerRef = useRef<AbortController | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  // 停止流式响应
  const handleStopStream = () => {
    try {
      // 停止 Fetch 请求
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }

      // 关闭 EventSource 连接
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }

      setIsStreaming(false);
      message.info('Streaming stopped');
    } catch (error) {
      console.error('Stop stream error:', error);
      message.error('Failed to stop streaming');
    }
  };

  // 使用 Fetch 方式的流式响应
  const handleFetchStream = async () => {
    try {
      // 创建新的 AbortController
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      await fetchRequest.stream('/api/stream/chat', {
        signal: abortController.signal,
        onMessage: (data: { text: string; done: boolean }) => {
          if (data.done) {
            setIsStreaming(false);
            abortControllerRef.current = null;
          } else {
            setStreamContent(prev => prev + data.text);
          }
        },
        onError: (error) => {
          console.error('Stream error:', error);
          message.error('Streaming error');
          handleStopStream();
        },
        onComplete: () => {
          setIsStreaming(false);
          abortControllerRef.current = null;
          message.success('Streaming completed');
        }
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        message.info('Streaming stopped');
      } else {
        console.error('Connection error:', error);
        message.error('Failed to create streaming connection');
      }
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  // 使用 EventSource 方式的流式响应
  const handleEventSourceStream = () => {
    try {
      // 关闭之前的连接
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      const eventSource = new EventSource('http://localhost:3000/api/stream/chat');
      eventSourceRef.current = eventSource;

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.done) {
            eventSource.close();
            eventSourceRef.current = null;
            setIsStreaming(false);
            message.success('Streaming completed');
          } else {
            setStreamContent(prev => prev + data.text);
          }
        } catch (error) {
          console.error('Parse error:', error);
          message.error('Data parsing error');
          handleStopStream();
        }
      };

      eventSource.onerror = (error) => {
        console.error('EventSource error:', error);
        message.error('Streaming connection failed');
        handleStopStream();
      };

      // 添加关闭事件监听
      eventSource.addEventListener('close', () => {
        eventSourceRef.current = null;
        setIsStreaming(false);
      });
    } catch (error) {
      console.error('Connection error:', error);
      message.error('Failed to create streaming connection');
      setIsStreaming(false);
      eventSourceRef.current = null;
    }
  };

  // 开始流式响应
  const handleStartStream = async () => {
    // 先停止之前的连接
    handleStopStream();

    setIsStreaming(true);
    setStreamContent('');

    // 根据选择的方法启动流式响应
    if (method === 'fetch') {
      await handleFetchStream();
    } else {
      handleEventSourceStream();
    }
  };

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      handleStopStream();
    };
  }, []);

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <RobotOutlined className="text-blue-500" />
          <span>{title}</span>
        </div>
      }
      className="shadow-md"
      extra={
        <Space>
          <Radio.Group
            value={method}
            onChange={e => setMethod(e.target.value)}
            optionType="button"
            buttonStyle="solid"
            disabled={isStreaming}
          >
            <Radio.Button value="fetch">Fetch</Radio.Button>
            <Radio.Button value="eventSource">EventSource</Radio.Button>
          </Radio.Group>
          <Button
            type="primary"
            icon={isStreaming ? <LoadingOutlined /> : <SendOutlined />}
            onClick={handleStartStream}
            disabled={isStreaming}
          >
            Start Streaming
          </Button>
          <Button
            danger
            icon={<StopOutlined />}
            onClick={handleStopStream}
            disabled={!isStreaming}
          >
            Stop Streaming
          </Button>
        </Space>
      }
    >
      <div className="bg-gray-50 rounded-lg p-4 min-h-[200px] relative">
        <ReactMarkdown
          components={{
            code: ({ className, children }) => {
              const match = /language-(\w+)/.exec(className || '');
              return match ? (
                <SyntaxHighlighter
                  style={vscDarkPlus}
                  language={match[1]}
                  PreTag="div"
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              ) : (
                <code className={className}>{children}</code>
              );
            }
          }}
        >
          {streamContent || 'Click "Start Streaming" to see the result...'}
        </ReactMarkdown>
        {isStreaming && (
          <div className="absolute bottom-4 left-4">
            <LoadingOutlined style={{ fontSize: 24 }} className="text-blue-500" />
          </div>
        )}
      </div>
    </Card>
  );
};

export default StreamChat;