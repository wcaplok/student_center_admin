import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { App, Button, Card, Descriptions, Form, Input, Tag, Typography } from 'antd';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/store';
import { api, body, errorMessage, roleLabels } from '@/services/academic';
import type { Role } from '@/services/academic';
import type { UserInfo } from '@/services/auth';
import AvatarUpload from '@/components/AvatarUpload';

export default observer(function AccountProfile() {
  const { t: translate } = useTranslation();
  const { UserStore } = useStore();
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);
  const user = UserStore.userInfo;
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [avatarSaving, setAvatarSaving] = useState(false);
  useEffect(() => { setAvatar(user?.avatar || ''); }, [user?.avatar]);
  const saveAvatar = async () => {
    setAvatarSaving(true);
    try {
      const current = await api<UserInfo>('/api/auth/avatar', { method: 'PUT', body: body({ avatar }) });
      UserStore.setUserInfo({ ...current, accessToken: UserStore.userInfo?.accessToken || '' });
      message.success(translate("Avatar saved"));
    } catch (error) { message.error(translate(errorMessage(error))); }
    finally { setAvatarSaving(false); }
  };
  const save = async (values: { oldPassword: string; newPassword: string }) => {
    setSaving(true);
    try { await api('/api/auth/change-password', { method: 'POST', body: body(values) }); message.success(translate("Password changed. Please sign in again.")); window.dispatchEvent(new Event('session-expired')); }
    catch (error) { message.error(translate(errorMessage(error))); }
    finally { setSaving(false); }
  };
  return <div className="academic-page"><Typography.Title level={2}>{translate("My account")}</Typography.Title>
    <Card title={translate("Avatar")}><AvatarUpload value={avatar} onChange={setAvatar} disabled={avatarSaving} /><Button type="primary" style={{ marginTop: 16 }} disabled={avatar === (user?.avatar || '')} loading={avatarSaving} onClick={saveAvatar}>{translate("Save avatar")}</Button><Button style={{ marginLeft: 8 }} disabled={avatarSaving || avatar === (user?.avatar || '')} onClick={() => setAvatar(user?.avatar || '')}>{translate("Discard changes")}</Button></Card>
    <Card title={translate("Account details")}><Descriptions column={{ xs: 1, sm: 2 }}><Descriptions.Item label={translate("Username")}>{user?.username}</Descriptions.Item><Descriptions.Item label={translate("Email")}>{user?.email}</Descriptions.Item><Descriptions.Item label={translate("Role")}><Tag color="blue">{translate(roleLabels[user?.roles[0] as Role])}</Tag></Descriptions.Item></Descriptions></Card>
    <Card title={translate("Change password")}><Form layout="vertical" onFinish={save} style={{ maxWidth: 420 }}>
      <Form.Item name="oldPassword" label={translate("Current password")} rules={[{ required: true }]}><Input.Password autoComplete="current-password" maxLength={128} /></Form.Item>
      <Form.Item name="newPassword" label={translate("New password")} rules={[{ required: true }, { min: 8, max: 128 }]}><Input.Password autoComplete="new-password" maxLength={128} /></Form.Item>
      <Form.Item name="confirmPassword" label={translate("Confirm new password")} dependencies={['newPassword']} rules={[{ required: true }, ({ getFieldValue }) => ({ validator: (_, value) => value === getFieldValue('newPassword') ? Promise.resolve() : Promise.reject(new Error('Passwords do not match')) })]}><Input.Password autoComplete="new-password" maxLength={128} /></Form.Item>
      <Button type="primary" htmlType="submit" loading={saving}>{translate("Change password")}</Button><Typography.Paragraph type="secondary" style={{ marginTop: 12 }}>{translate("Changing your password signs out all your sessions.")}</Typography.Paragraph>
    </Form></Card>
  </div>;
});
