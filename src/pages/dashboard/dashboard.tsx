/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { Card, Row, Col, Statistic, Progress, List, Button, Timeline, Tag, Tooltip, Alert, Badge } from 'antd';
import {
  ArrowUpOutlined, ArrowDownOutlined, UserOutlined, ShoppingCartOutlined,
  FileTextOutlined, TeamOutlined, ReloadOutlined,
  CheckCircleOutlined, ClockCircleOutlined, InfoCircleOutlined,
  HomeOutlined
} from '@ant-design/icons';
import { Area, Pie } from '@ant-design/plots';
import { RouteConfig } from '@/types/route';
export const routeConfig: RouteConfig = {
    title: 'route.dashboard',
    icon: <HomeOutlined />,
    layout: true,
    sort: 0,

}
const Dashboard: React.FC = () => {
  // 统计数据
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    users: 112893,
    orders: 8846,
    articles: 93,
    teams: 12
  });

  // 系统公告
  const announcements = [
    {
      id: 1,
      title: 'System Upgrade Notice',
      type: 'warning',
      content: 'Scheduled maintenance starts this Saturday at 2:00 AM and will take approximately two hours.',
      date: '2024-01-20'
    },
    {
      id: 2,
      title: 'New Features Available',
      type: 'success',
      content: 'The new analytics features are now available. Try them out!',
      date: '2024-01-19'
    }
  ];

  // 待办事项
  const todos = [
    { id: 1, title: 'Review new user applications', status: 'pending', priority: 'high', deadline: '2024-01-21' },
    { id: 2, title: 'System upgrade and maintenance', status: 'completed', priority: 'medium', deadline: '2024-01-20' },
    { id: 3, title: 'Generate weekly data report', status: 'pending', priority: 'low', deadline: '2024-01-22' }
  ];

  // 访问量数据
  const [visitData] = useState([
    { date: '2024-01', value: 3 },
    { date: '2024-02', value: 4 },
    { date: '2024-03', value: 3.5 },
    { date: '2024-04', value: 5 },
    { date: '2024-05', value: 4.9 },
    { date: '2024-06', value: 6 },
  ]);

  const pieData = [
    { type: 'Category 1', value: 27 },
    { type: 'Category 2', value: 25 },
    { type: 'Category 3', value: 18 },
    { type: 'Category 4', value: 15 },
    { type: 'Category 5', value: 10 },
  ];

  // 刷新数据
  const handleRefresh = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStats(prev => ({
        ...prev,
        users: prev.users + Math.floor(Math.random() * 100)
      }));
    } finally {
      setLoading(false);
    }
  };

  const areaConfig = {
    data: visitData,
    xField: 'date',
    yField: 'value',
    smooth: true,
    areaStyle: {
      fill: 'l(270) 0:#ffffff 0.5:#7ec2f3 1:#1890ff',
    },
    line: {
      color: '#1890ff'
    }
  };

  const pieConfig = {
    data: pieData,
    angleField: 'value',
    colorField: 'type',
    radius: 0.8,
    label: {
      type: 'outer',
      content: '{name} {percentage}'
    },
    interactions: [
      {
        type: 'element-active'
      }
    ]
  };

  return (
    <div>
      {/* 系统公告 */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={24}>
          {announcements.map(announcement => (
            <Alert
              key={announcement.id}
              message={announcement.title}
              description={announcement.content}
              type={announcement.type as any}
              showIcon
              style={{ marginBottom: '12px' }}
            />
          ))}
        </Col>
      </Row>

      {/* 数据概览卡片 */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} loading={loading}>
            <Statistic
              title="Total Users"
              value={stats.users}
              prefix={<UserOutlined />}
              suffix={
                <Tooltip title="Up 8.5% from last month">
                  <ArrowUpOutlined style={{ color: '#3f8600' }} />
                </Tooltip>
              }
            />
            <div style={{ marginTop: 8 }}>
              <Progress percent={85} showInfo={false} />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} loading={loading}>
            <Statistic
              title="Total Orders"
              value={stats.orders}
              prefix={<ShoppingCartOutlined />}
              valueStyle={{ color: '#3f8600' }}
              suffix={<ArrowUpOutlined />}
            />
            <div style={{ marginTop: 8 }}>
              <Progress percent={75} showInfo={false} status="active" />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} loading={loading}>
            <Statistic
              title="Articles"
              value={stats.articles}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#cf1322' }}
              suffix={<ArrowDownOutlined />}
            />
            <div style={{ marginTop: 8 }}>
              <Progress percent={45} showInfo={false} status="exception" />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} loading={loading}>
            <Statistic
              title="Teams"
              value={stats.teams}
              prefix={<TeamOutlined />}
            />
            <div style={{ marginTop: 8 }}>
              <Progress percent={60} showInfo={false} />
            </div>
          </Card>
        </Col>
      </Row>

      {/* 图表和待办事项 */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col xs={24} lg={16}>
          <Card
            title="Traffic Trends"
            bordered={false}
            extra={
              <Button
                type="text"
                icon={<ReloadOutlined />}
                loading={loading}
                onClick={handleRefresh}
              >
                Refresh
              </Button>
            }
          >
            <Area {...areaConfig} height={300} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card
            title="Tasks"
            bordered={false}
            extra={<Button type="link">View All</Button>}
          >
            <Timeline
              style={{ padding: '20px 0' }}
              items={todos.map(todo => ({
                dot: todo.status === 'completed'
                  ? <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  : <ClockCircleOutlined style={{ color: '#faad14' }} />,
                children: (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{todo.title}</span>
                      <Tag color={
                        todo.priority === 'high' ? 'red' :
                        todo.priority === 'medium' ? 'orange' : 'blue'
                      }>
                        {todo.priority.toUpperCase()}
                      </Tag>
                    </div>
                    <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                      {todo.deadline}
                    </div>
                  </>
                )
              }))}
            />
          </Card>
        </Col>
      </Row>

      {/* 数据分布和活动列表 */}
      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}>
          <Card
            title="Data Distribution"
            bordered={false}
            extra={
              <Tooltip title="Data from the last 30 days">
                <InfoCircleOutlined style={{ color: '#999' }} />
              </Tooltip>
            }
          >
            <Pie {...pieConfig} height={300} />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card
            title="Recent Activity"
            bordered={false}
            extra={<Button type="link">More</Button>}
          >
            <List
              dataSource={[
                { title: 'User A completed an order', time: '2 minutes ago', type: 'success' },
                { title: 'New user registered', time: '5 minutes ago', type: 'info' },
                { title: 'System update completed', time: '1 hour ago', type: 'warning' },
                { title: 'Data backup completed', time: '2 hours ago', type: 'success' },
              ]}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Badge status={item.type as any} />}
                    title={item.title}
                    description={item.time}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
