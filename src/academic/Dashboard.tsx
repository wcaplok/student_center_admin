import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Empty, List, Progress, Row, Skeleton, Space, Statistic, Tag, Timeline, Typography } from 'antd';
import { CheckCircleOutlined, InfoCircleOutlined, LockOutlined, ReadOutlined, ReloadOutlined, StopOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';
import { Column, Pie } from '@ant-design/plots';
import { useNavigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/store';
import { api, errorMessage, statusColors, statusLabels } from '@/services/academic';
import type { Overview } from '@/services/academic';

export default observer(function Dashboard() {
  const navigate = useNavigate();
  const { ConfigStore, UserStore } = useStore();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    api<Overview>('/api/overview', { signal: controller.signal }).then(setData)
      .catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);
  const isAdmin = UserStore.hasRole('admin');
  const theme = ConfigStore.isDark ? 'dark' : 'light';
  const refresh = <Button type="text" icon={<ReloadOutlined />} loading={loading} onClick={() => setRevision(x => x + 1)}>Refresh</Button>;
  return <div className="academic-page student-overview">
    <div className="academic-heading"><div><Typography.Title level={2}>Academic overview</Typography.Title><Typography.Text type="secondary">Welcome back, {UserStore.userName}. Here is your student community at a glance.</Typography.Text></div>{refresh}</div>
    <Alert type="info" showIcon message="Student management workspace" description={isAdmin ? 'Manage student records, create accounts, and assign access from the Administration menu.' : 'You can view and update student records. Adding, deleting, and account administration are reserved for administrators.'} />
    {error && <Alert type="error" showIcon message={error} action={<Button onClick={() => setRevision(x => x + 1)}>Retry</Button>} />}
    {loading && !data ? <Skeleton active /> : data && !error && <>
      <Row gutter={[24, 24]}>{[
        { title: 'Total students', value: data.total, icon: <TeamOutlined />, color: '#1677ff', percent: data.total ? 100 : 0 },
        { title: 'Active students', value: data.active, icon: <CheckCircleOutlined />, color: '#3f8600', percent: data.total ? Math.round(data.active / data.total * 100) : 0 },
        { title: 'Graduated', value: data.graduated, icon: <ReadOutlined />, color: '#722ed1', percent: data.total ? Math.round(data.graduated / data.total * 100) : 0 },
        { title: 'Suspended', value: data.suspended, icon: <StopOutlined />, color: '#cf1322', percent: data.total ? Math.round(data.suspended / data.total * 100) : 0 },
      ].map(item => <Col xs={24} sm={12} md={6} key={item.title}><Card bordered={false} loading={loading}><Statistic title={item.title} value={item.value} prefix={item.icon} valueStyle={{ color: item.color }} /><Progress percent={item.percent} showInfo={false} strokeColor={item.color} style={{ marginTop: 8 }} /><Typography.Text type="secondary" style={{ fontSize: 12 }}>{item.percent}% of all student records</Typography.Text></Card></Col>)}</Row>
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}><Card title="Students by class" bordered={false} extra={refresh}><div className="overview-chart">{data.classes.length ? <Column data={data.classes} xField="name" yField="count" height={300} theme={theme} colorField="name" axis={{ y: { title: 'Students', tickCount: Math.min(Math.max(...data.classes.map(item => item.count), 1) + 1, 5) }, x: { title: false } }} legend={false} /> : <Empty description="No classes yet" />}</div></Card></Col>
        <Col xs={24} lg={8}><Card title="Quick access" bordered={false}><Timeline style={{ padding: '20px 0' }} items={[
          { dot: <TeamOutlined style={{ color: '#1677ff' }} />, children: <><Button type="link" style={{ padding: 0 }} onClick={() => navigate('/students')}>Student records</Button><Typography.Paragraph type="secondary">Search students and update their academic information.</Typography.Paragraph></> },
          ...(isAdmin ? [
            { dot: <UserOutlined style={{ color: '#52c41a' }} />, children: <><Button type="link" style={{ padding: 0 }} onClick={() => navigate('/system/user')}>Accounts & access</Button><Typography.Paragraph type="secondary">Create accounts and link students to their own profiles.</Typography.Paragraph></> },
            { dot: <LockOutlined style={{ color: '#722ed1' }} />, children: <><Button type="link" style={{ padding: 0 }} onClick={() => navigate('/system/role')}>Roles & permissions</Button><Typography.Paragraph type="secondary">Review the access rules for each role.</Typography.Paragraph></> },
          ] : [{ dot: <UserOutlined />, children: <><Button type="link" style={{ padding: 0 }} onClick={() => navigate('/profile')}>My account</Button><Typography.Paragraph type="secondary">Review your account and change your password.</Typography.Paragraph></> }]),
        ]} /></Card></Col>
      </Row>
      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}><Card title="Students by major" bordered={false} extra={<InfoCircleOutlined title="Based on current student records" />}><div className="overview-chart">{data.majors.length ? <Pie data={data.majors} angleField="count" colorField="name" radius={0.8} height={300} theme={theme} legend={{ color: { position: 'bottom' } }} tooltip={{ title: 'name', items: [{ channel: 'y', name: 'Students' }] }} /> : <Empty description="No student records yet" />}</div></Card></Col>
        <Col xs={24} md={12}><Card title="Recently updated students" bordered={false} extra={<Button type="link" onClick={() => navigate('/students')}>View all students</Button>}><List dataSource={data.recent} locale={{ emptyText: 'Add a student to get started' }} renderItem={student => <List.Item extra={<Tag color={statusColors[student.status]}>{statusLabels[student.status]}</Tag>}><List.Item.Meta avatar={<Badge status={student.status === 'active' ? 'success' : student.status === 'graduated' ? 'processing' : 'warning'} />} title={student.fullName} description={<Space direction="vertical" size={0}><span>{student.studentCode} · {student.className}</span><span>{new Date(student.updatedAt).toLocaleString('en-GB')}</span></Space>} /></List.Item>} /></Card></Col>
      </Row>
    </>}
  </div>;
});
