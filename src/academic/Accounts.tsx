import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Alert, App, Avatar, Button, Card, Form, Input, Modal, Select, Space, Switch, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined, UserOutlined } from '@ant-design/icons';
import AvatarUpload from '@/components/AvatarUpload';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/store';
import { api, body, errorMessage, roleLabels } from '@/services/academic';
import type { Account, Role, StudentOption } from '@/services/academic';

interface AccountInput { avatar?: string; username: string; email: string; role: Role; studentId?: string; branchIds?: string[]; classIds?: string[]; studentIds?: string[]; canGrade?: boolean; status: 'active' | 'inactive'; password?: string }
export default observer(function Accounts() {
  const { t: translate } = useTranslation();
  const { UserStore } = useStore();
  const { message, modal } = App.useApp();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [branches, setBranches] = useState<{ id: string; name: string; active: boolean }[]>([]);
  const [classes, setClasses] = useState<{ id: string; name: string; active: boolean }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Account | null | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<AccountInput>();
  const role = Form.useWatch('role', form);
  const isSelf = editing?.id === UserStore.userInfo?.id;
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    Promise.all([api<Account[]>('/api/users', { signal: controller.signal }), api<StudentOption[]>('/api/student-options', { signal: controller.signal }),
      api<typeof branches>('/api/v1/branches', { signal: controller.signal }), api<typeof classes>('/api/v1/classes', { signal: controller.signal })])
      .then(([accounts, students, branches, classes]) => { setAccounts(accounts); setStudents(students); setBranches(branches); setClasses(classes); })
      .catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);
  const openEditor = (account: Account | null) => {
    form.resetFields(); form.setFieldsValue(account ? { ...account, studentId: account.studentId || undefined } : { role: 'teacher', status: 'active' });
    setEditing(account);
  };
  const save = async () => {
    if (editing === undefined) return;
    let values: AccountInput;
    try { values = await form.validateFields(); } catch { return; }
    setSaving(true);
    try {
      await api(editing ? `/api/users/${editing.id}` : '/api/users', { method: editing ? 'PUT' : 'POST', body: body(values) });
      const selfChanged = isSelf && !!values.password;
      if (isSelf && !selfChanged) {
        const current = await api<import('@/services/auth').UserInfo>('/api/auth/me');
        UserStore.setUserInfo({ ...current, accessToken: UserStore.userInfo?.accessToken || '' });
      }
      setEditing(undefined); setRevision(x => x + 1);
      message.success(editing ? 'Account updated' : 'Account created');
      if (selfChanged) window.dispatchEvent(new Event('session-expired'));
    } catch (error) { message.error(translate(errorMessage(error))); }
    finally { setSaving(false); }
  };
  const remove = (account: Account) => modal.confirm({
    title: `Delete account "${account.username}"?`, content: 'Access will be revoked immediately. The linked student record will be kept.',
    okText: translate("Delete account"), okButtonProps: { danger: true },
    onOk: async () => { try { await api(`/api/users/${account.id}`, { method: 'DELETE' }); message.success(translate("Account deleted")); setRevision(x => x + 1); } catch (error) { message.error(translate(errorMessage(error))); throw error; } },
  });
  const columns: ColumnsType<Account> = [
    { title: translate("Account"), dataIndex: 'username', render: (username, account) => <Space><Avatar src={account.avatar || undefined} icon={<UserOutlined />} />{username}</Space> },
    { title: translate("Email"), dataIndex: 'email' },
    { title: translate("Role"), dataIndex: 'role', render: (role: Role) => <Tag color={role === 'admin' ? 'purple' : role === 'teacher' ? 'blue' : 'green'}>{translate(roleLabels[role])}</Tag> },
    { title: translate("Student profile"), dataIndex: 'studentId', render: (id: string | null) => { const student = students.find(s => s.id === id); return student ? `${student.studentCode} · ${student.fullName}` : '—'; } },
    { title: translate("Assigned scope"), key: 'scope', render: (_, account) => {
      if (account.role === 'manager') return account.branchIds.map(id => branches.find(row => row.id === id)?.name ?? id).join(', ') || 'No branches';
      if (account.role === 'assistant') return account.classIds.map(id => classes.find(row => row.id === id)?.name ?? id).join(', ') || 'No classes';
      if (account.role === 'parent') return account.studentIds.map(id => students.find(row => row.id === id)?.fullName ?? id).join(', ') || 'No children';
      return '—';
    } },
    { title: translate("Status"), dataIndex: 'status', render: value => <Tag color={value === 'active' ? 'green' : 'default'}>{value === 'active' ? translate("Active") : translate("Disabled")}</Tag> },
    { title: translate("Actions"), key: 'actions', render: (_, account) => <Space size={0}><Button type="link" icon={<EditOutlined />} onClick={() => openEditor(account)}>{translate("Edit")}</Button><Button type="link" danger icon={<DeleteOutlined />} disabled={account.id === UserStore.userInfo?.id} onClick={() => remove(account)}>{translate("Delete")}</Button></Space> },
  ];
  return <div className="academic-page"><div className="academic-heading"><div><Typography.Title level={2}>{translate("Accounts & access")}</Typography.Title><Typography.Text type="secondary">{translate("Create sign-in accounts and assign their role and student profile.")}</Typography.Text></div><Button type="primary" icon={<PlusOutlined />} onClick={() => openEditor(null)} disabled={!!error}>{translate("Add account")}</Button></div>
    <Alert type="info" showIcon message={translate("Assign access to branches, classes or children")}
      description={translate("Saving parent links confirms the relationship. Access changes revoke existing sessions. Accounts with no assigned scope receive no scoped records.")} />
    <Card><Space wrap style={{ marginBottom: 20 }}><Input.Search placeholder={translate("Search username or email")} allowClear value={search} onChange={e => setSearch(e.target.value)} style={{ width: 300 }} /><Button icon={<ReloadOutlined />} loading={loading} onClick={() => setRevision(x => x + 1)}>{translate("Refresh")}</Button></Space>
      {error && <Alert type="error" showIcon message={translate(error)} action={<Button onClick={() => setRevision(x => x + 1)}>{translate("Retry")}</Button>} style={{ marginBottom: 16 }} />}
      <Table<Account> rowKey="id" columns={columns} loading={loading} dataSource={error ? [] : accounts.filter(a => `${a.username} ${a.email}`.toLowerCase().includes(search.toLowerCase()))} scroll={{ x: 1050 }} pagination={{ pageSize: 10, showTotal: total => `${total} accounts` }} />
    </Card>
    <Modal title={editing ? 'Edit account' : translate("Add account")} open={editing !== undefined} onOk={save} onCancel={() => !saving && setEditing(undefined)} confirmLoading={saving} okText={translate("Save account")} destroyOnClose maskClosable={!saving}>
      <Form form={form} layout="vertical" preserve={false}>
        <Form.Item name="avatar" label={translate("Avatar")} extra="Avatar changes are saved when you save the account."><AvatarUpload disabled={saving} /></Form.Item>
        <Form.Item name="username" label={translate("Username")} rules={[{ required: true }, { pattern: /^[a-zA-Z0-9_]{3,40}$/, message: translate("Use 3–40 letters, digits, or underscores") }]}><Input maxLength={40} /></Form.Item>
        <Form.Item name="email" label={translate("Email")} rules={[{ required: true }, { type: 'email' }]}><Input maxLength={254} /></Form.Item>
        <Form.Item name="role" label={translate("Role")} rules={[{ required: true }]} extra={isSelf ? translate('You cannot remove your own administrator access.') : undefined}><Select disabled={isSelf} options={Object.entries(roleLabels).map(([value, label]) => ({ value, label: translate(label) }))} /></Form.Item>
        {role === 'student' && <Form.Item name="studentId" label={translate("Student profile")} rules={[{ required: true, message: translate("Select a student profile") }]}><Select showSearch optionFilterProp="label" placeholder={translate("Choose a student")} options={students.map(s => ({ value: s.id, label: `${s.studentCode} · ${s.fullName}`, disabled: accounts.some(a => a.id !== editing?.id && a.studentId === s.id) }))} /></Form.Item>}
        {role === 'manager' && <Form.Item name="branchIds" label={translate("Assigned branches")}><Select mode="multiple" optionFilterProp="label"
          options={branches.map(row => ({ value: row.id, label: row.name, disabled: !row.active }))} /></Form.Item>}
        {role === 'assistant' && <Form.Item name="classIds" label={translate("Assigned classes")}><Select mode="multiple" optionFilterProp="label"
          options={classes.map(row => ({ value: row.id, label: row.name, disabled: !row.active }))} /></Form.Item>}
        {role === 'assistant' && <Form.Item name="canGrade" label={translate("Allow grading in assigned classes")} valuePropName="checked"><Switch /></Form.Item>}
        {role === 'parent' && <Form.Item name="studentIds" label={translate("Confirmed children")} extra="Confirm the guardian relationship before saving.">
          <Select mode="multiple" optionFilterProp="label" options={students.map(row => ({ value: row.id, label: `${row.studentCode} · ${row.fullName}` }))} /></Form.Item>}
        <Form.Item name="status" label={translate("Status")} rules={[{ required: true }]}><Select disabled={isSelf} options={[{ value: 'active', label: translate("Active") }, { value: 'inactive', label: translate("Disabled") }]} /></Form.Item>
        <Form.Item name="password" label={editing ? translate("New password") : translate("Password")} extra={editing ? 'Leave blank to keep the current password.' : 'At least 8 characters.'} rules={[{ required: !editing }, { min: 8, max: 128 }]}><Input.Password autoComplete="new-password" maxLength={128} /></Form.Item>
      </Form>
    </Modal>
  </div>;
});
