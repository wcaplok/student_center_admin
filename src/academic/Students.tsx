import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, App, Button, Card, Drawer, Form, Input, Modal, Select, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/store';
import { api, body, errorMessage, statusColors, statusLabels } from '@/services/academic';
import type { Student, StudentInput } from '@/services/academic';
import StudentForm from './components/StudentForm';
import StudentDetails from './components/StudentDetails';

interface StudentList { list: Student[]; total: number; majors: string[] }
export default observer(function Students() {
  const { t: translate } = useTranslation();
  const { UserStore } = useStore();
  const { message, modal } = App.useApp();
  const canCreate = UserStore.hasPermission('/students', 'create');
  const canEdit = UserStore.hasPermission('/students', 'edit');
  const canDelete = UserStore.hasPermission('/students', 'delete');
  const [result, setResult] = useState<StudentList>({ list: [], total: 0, majors: [] });
  const [query, setQuery] = useState({ search: '', status: '', major: '', current: 1, pageSize: 10 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [editing, setEditing] = useState<Student | null | undefined>(undefined);
  const [selected, setSelected] = useState<Student | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<StudentInput>();
  const requestId = useRef(0);
  useEffect(() => {
    const id = ++requestId.current;
    const controller = new AbortController();
    setLoading(true); setError('');
    api<StudentList>(`/api/students?${new URLSearchParams(Object.entries(query).map(([key, value]) => [key, String(value)]))}`, { signal: controller.signal })
      .then(data => { if (id === requestId.current) setResult(data); })
      .catch(error => { if (!controller.signal.aborted && id === requestId.current) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted && id === requestId.current) setLoading(false); });
    return () => controller.abort();
  }, [query, revision]);
  const reload = useCallback(() => setRevision(value => value + 1), []);
  const openEditor = (student: Student | null) => {
    form.resetFields();
    form.setFieldsValue(student || { gender: 'other', status: 'active', enrollmentYear: new Date().getFullYear() });
    setEditing(student);
  };
  const view = async (record: Student) => {
    try { setSelected(await api<Student>(`/api/students/${record.id}`)); }
    catch (error) { message.error(translate(errorMessage(error))); }
  };
  const save = async () => {
    if (editing === undefined || (editing ? !canEdit : !canCreate)) return;
    let values: StudentInput;
    try { values = await form.validateFields(); } catch { return; }
    setSaving(true);
    try {
      const updated = await api<Student>(editing ? `/api/students/${editing.id}` : '/api/students', { method: editing ? 'PUT' : 'POST', body: body(values) });
      if (selected?.id === updated.id) setSelected(updated);
      message.success(editing ? 'Student updated' : 'Student created');
      setEditing(undefined); reload();
    } catch (error) { message.error(translate(errorMessage(error))); }
    finally { setSaving(false); }
  };
  const remove = (record: Student) => modal.confirm({
    title: `Delete ${record.fullName}?`, content: `Student ${record.studentCode} will be permanently deleted.`,
    okText: translate("Delete student"), okButtonProps: { danger: true },
    onOk: async () => {
      try {
        await api(`/api/students/${record.id}`, { method: 'DELETE' });
        message.success(translate("Student deleted"));
        if (result.list.length === 1 && query.current > 1) setQuery(q => ({ ...q, current: q.current - 1 })); else reload();
      } catch (error) { message.error(translate(errorMessage(error))); throw error; }
    },
  });
  const columns: ColumnsType<Student> = [
    { title: translate("Student"), key: 'student', width: 230, render: (_, s) => <><Button type="link" style={{ padding: 0 }} onClick={() => view(s)}>{s.fullName}</Button><div className="academic-muted">{s.studentCode}</div></> },
    { title: translate("Email"), dataIndex: 'email', width: 220 },
    { title: translate("Major / Class"), key: 'class', width: 220, render: (_, s) => <>{s.major}<div className="academic-muted">{s.className}</div></> },
    { title: translate("Enrollment"), dataIndex: 'enrollmentYear', width: 110 },
    { title: translate("Status"), dataIndex: 'status', width: 120, render: (status: Student['status']) => <Tag color={statusColors[status]}>{translate(statusLabels[status])}</Tag> },
    { title: translate("Actions"), key: 'actions', width: 240, render: (_, s) => <Space size={0}>
      <Button type="link" icon={<EyeOutlined />} onClick={() => view(s)}>{translate("View")}</Button>
      {canEdit && <Button type="link" icon={<EditOutlined />} onClick={() => openEditor(s)}>{translate("Edit")}</Button>}
      {canDelete && <Button type="link" danger icon={<DeleteOutlined />} onClick={() => remove(s)}>{translate("Delete")}</Button>}
    </Space> },
  ];
  return <div className="academic-page">
    <div className="academic-heading"><div><Typography.Title level={2}>{translate("Students")}</Typography.Title><Typography.Text type="secondary">{translate("Manage student records, academic information, and enrollment.")}</Typography.Text></div>
      {canCreate && <Button type="primary" icon={<PlusOutlined />} onClick={() => openEditor(null)}>{translate("Add student")}</Button>}
    </div>
    {!canDelete && <Alert type="info" showIcon message={canEdit ? 'Teacher access' : 'Scoped access'}
      description={canEdit ? 'You can view and update student records. Only administrators can add or delete students and manage accounts.' : 'You can view students within your assigned scope.'} />}
    <Card>
      <Space wrap style={{ marginBottom: 20, width: '100%' }}>
        <Input.Search prefix={<SearchOutlined />} placeholder={translate("Search ID, name, email, or class")} aria-label={translate("Search students")} value={search} onChange={e => setSearch(e.target.value)} onSearch={value => setQuery(q => ({ ...q, search: value.trim(), current: 1 }))} allowClear style={{ width: 310, maxWidth: '100%' }} />
        <Select aria-label={translate("Filter by status")} placeholder={translate("All statuses")} allowClear style={{ width: 155 }} value={query.status || undefined} onChange={value => setQuery(q => ({ ...q, status: value || '', current: 1 }))} options={Object.entries(statusLabels).map(([value, label]) => ({ value, label: translate(label) }))} />
        <Select aria-label={translate("Filter by major")} placeholder={translate("All majors")} allowClear style={{ width: 215 }} value={query.major || undefined} onChange={value => setQuery(q => ({ ...q, major: value || '', current: 1 }))} options={result.majors.map(value => ({ value, label: value }))} />
        <Button onClick={() => { setSearch(''); setQuery({ search: '', status: '', major: '', current: 1, pageSize: 10 }); }}>{translate("Reset")}</Button>
        <Button icon={<ReloadOutlined />} onClick={reload} loading={loading}>{translate("Refresh")}</Button>
      </Space>
      {error && <Alert type="error" showIcon message={translate(error)} action={<Button onClick={reload}>{translate("Retry")}</Button>} style={{ marginBottom: 16 }} />}
      <Table<Student> rowKey="id" columns={columns} dataSource={error ? [] : result.list} loading={loading} scroll={{ x: 1150 }} locale={{ emptyText: error ? 'Unable to load student records' : 'No students found' }} pagination={{ current: query.current, pageSize: query.pageSize, total: result.total, showSizeChanger: true, showTotal: total => `${total} students`, onChange: (current, pageSize) => setQuery(q => ({ ...q, current, pageSize })) }} />
    </Card>
    <Modal title={editing ? 'Edit student' : translate("Add student")} open={editing !== undefined} onCancel={() => !saving && setEditing(undefined)} onOk={save} confirmLoading={saving} okText={editing ? 'Save changes' : 'Create student'} width={720} destroyOnClose maskClosable={!saving}>
      <Form form={form} layout="vertical" requiredMark="optional" preserve={false}><StudentForm /></Form>
    </Modal>
    <Drawer title={translate("Student profile")} open={!!selected} onClose={() => setSelected(null)} width={Math.min(760, window.innerWidth)}>{selected && <StudentDetails student={selected} />}</Drawer>
  </div>;
});
