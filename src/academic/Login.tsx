import { useState } from 'react';
import { Alert, App, Button, Card, Checkbox, Form, Input, Typography } from 'antd';
import { LockOutlined, ReadOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store';
import { authService } from '@/services/auth';
import { errorMessage } from '@/services/academic';

export default function Login() {
  const { UserStore } = useStore();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const login = async (values: { username: string; password: string; remember?: boolean }) => {
    setLoading(true); setError('');
    try {
      const result = await authService.login({ ...values, loginType: 'account' });
      UserStore.setUserInfo({ ...result.user, accessToken: result.token }); message.success('Welcome back');
      navigate(result.user.roles.includes('student') ? '/my-profile' : result.user.roles.some(role => ['admin', 'teacher'].includes(role)) ? '/dashboard' : '/center', { replace: true });
    } catch (error) { setError(errorMessage(error)); } finally { setLoading(false); }
  };
  return <div className="academic-login"><div className="academic-login-intro"><div className="academic-brand"><ReadOutlined /> Student Admin</div><Typography.Title>One place for your<br />student community.</Typography.Title><Typography.Paragraph>Keep academic records organized and give every person the access they need.</Typography.Paragraph><div className="academic-login-roles"><span>Administrator · Manage & oversee</span><span>Teacher · View & update</span><span>Student · View your own profile</span></div></div>
    <Card className="academic-login-card"><Typography.Title level={2}>Welcome back</Typography.Title><Typography.Paragraph type="secondary">Sign in with your university account.</Typography.Paragraph>
      {error && <Alert showIcon type="error" message={error} style={{ marginBottom: 20 }} />}
      <Form layout="vertical" onFinish={login} initialValues={{ remember: false }} requiredMark={false}>
        <Form.Item name="username" label="Username" rules={[{ required: true, whitespace: true }]}><Input prefix={<UserOutlined />} autoComplete="username" size="large" maxLength={40} /></Form.Item>
        <Form.Item name="password" label="Password" rules={[{ required: true }]}><Input.Password prefix={<LockOutlined />} autoComplete="current-password" size="large" maxLength={128} /></Form.Item>
        <Form.Item name="remember" valuePropName="checked"><Checkbox>Keep me signed in for 7 days</Checkbox></Form.Item>
        <Button htmlType="submit" type="primary" size="large" block loading={loading}>Sign in</Button>
      </Form>
      {import.meta.env.DEV && <Alert type="info" message="Local demo accounts" description={<span><strong>admin</strong>, <strong>teacher</strong>, or <strong>student</strong><br />Default password: <strong>123456</strong></span>} style={{ marginTop: 24 }} />}
      <Typography.Paragraph type="secondary" style={{ marginTop: 20, marginBottom: 0 }}>Need an account or a password reset? Contact your administrator.</Typography.Paragraph>
    </Card>
  </div>;
}
