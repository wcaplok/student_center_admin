import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Alert, Button, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table, Tabs, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useStore } from '@/store';
import { api, body, errorMessage } from '@/services/academic';
import SessionAttendance from './components/SessionAttendance';

type Row = { id: string; active: boolean } & Record<string, string | number | boolean>;
type Field = { key: string; label: string; source?: string; type?: 'number' | 'date' };
const field = (key: string, label: string, source?: string): Field => ({ key, label, source });
const groups: Record<string, { label: string; fields: Field[] }> = {
  branches: { label: 'Branches', fields: [field('name', 'Name'), field('address', 'Address')] },
  rooms: { label: 'Rooms', fields: [field('name', 'Name'), field('branchId', 'Branch', 'branches'), { key: 'capacity', label: 'Capacity', type: 'number' }] },
  subjects: { label: 'Subjects', fields: [field('name', 'Name')] },
  courses: { label: 'Courses', fields: [field('name', 'Name'), field('subjectId', 'Subject', 'subjects'), field('level', 'Level')] },
  classes: { label: 'Classes', fields: [field('name', 'Name'), field('courseId', 'Course', 'courses'), field('branchId', 'Branch', 'branches'), field('teacherId', 'Teacher', 'teachers'), { key: 'capacity', label: 'Capacity', type: 'number' }] },
  enrollments: { label: 'Enrollments', fields: [field('classId', 'Class', 'classes'), field('studentId', 'Student', 'students')] },
  sessions: { label: 'Sessions', fields: [field('classId', 'Class', 'classes'), field('roomId', 'Room', 'rooms'), field('topic', 'Topic'), { key: 'startsAt', label: 'Starts', type: 'date' }, { key: 'endsAt', label: 'Ends', type: 'date' }] },
};
const endpoint = (key: string) => `/api/v1/${key}`;
const localDate = (value: string) => {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function Center() {
  const { t: translate, i18n } = useTranslation();
  const { UserStore } = useStore();
  const admin = UserStore.userInfo?.roles.includes('admin');
  const manager = UserStore.userInfo?.roles.includes('manager');
  const resourcesEditable = admin ? Object.keys(groups) : manager ? ['rooms', 'classes', 'enrollments', 'sessions'] : [];
  const keys = admin || manager ? Object.keys(groups) : ['classes', 'sessions'];
  const [key, setKey] = useState(admin ? 'branches' : 'classes');
  const [data, setData] = useState<Record<string, Row[]>>({});
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [attendanceSession, setAttendanceSession] = useState<Row | null>(null);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form] = Form.useForm();
  const group = groups[key];
  const canManage = resourcesEditable.includes(key);

  useEffect(() => {
    let disposed = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const resources = admin || manager ? Object.keys(groups) : ['classes', 'sessions'];
        const rows = await Promise.all(resources.map(async name => [name, await api<Row[]>(endpoint(name))] as const));
        const next = Object.fromEntries(rows);
        if (admin || manager) {
          const options = await api<{ teachers: Row[]; students: Row[] }>('/api/center-options');
          next.teachers = options.teachers;
          next.students = options.students;
        }
        if (!disposed) setData(next);
      } catch (failure) {
        if (!disposed) setError(errorMessage(failure));
      } finally {
        if (!disposed) setLoading(false);
      }
    };
    void load();
    return () => { disposed = true; };
  }, [admin, manager, revision]);

  const open = (row: Row | 'new') => {
    form.resetFields();
    if (row !== 'new') form.setFieldsValue(Object.fromEntries(group.fields.map(({ key, type }) =>
      [key, type === 'date' ? localDate(String(row[key])) : row[key]])));
    setEditing(row);
  };
  const save = async (values: Record<string, unknown>) => {
    if (!editing || saving) return;
    setSaving(true);
    try {
      const input = { ...values };
      for (const field of group.fields) if (field.type === 'date') input[field.key] = new Date(String(values[field.key])).toISOString();
      await api(editing === 'new' ? endpoint(key) : `${endpoint(key)}/${editing.id}`, {
        method: editing === 'new' ? 'POST' : 'PUT', body: body(input),
      });
      setEditing(null);
      setRevision(value => value + 1);
      message.success(translate('Record saved'));
    } catch (failure) {
      message.error(translate(errorMessage(failure)));
    } finally {
      setSaving(false);
    }
  };
  const archive = async (row: Row) => {
    try {
      await api(`${endpoint(key)}/${row.id}`, { method: 'DELETE' });
      setRevision(value => value + 1);
      message.success(translate('Record archived'));
    } catch (failure) {
      message.error(translate(errorMessage(failure)));
    }
  };
  const columns: ColumnsType<Row> = group.fields.filter(field => admin || manager || !field.source || field.source === 'classes').map(field => ({
    title: translate(field.label),
    key: field.key,
    render: (_: unknown, row: Row) => {
      const value = String(row[field.key]);
      if (field.type === 'date') return new Date(value).toLocaleString(i18n.resolvedLanguage);
      return field.source ? data[field.source]?.find(item => item.id === value)?.name ?? '—' : value;
    },
  }));
  columns.push({ title: translate("Status"), key: 'active', render: (_, row) => {
    const status = key === 'enrollments' && row.status ? String(row.status) : row.active ? 'active' : 'archived';
    return <Tag color={status === 'active' ? 'green' : status === 'paused' ? 'orange' : undefined}>
      {translate(status.charAt(0).toUpperCase() + status.slice(1))}</Tag>;
  } });
  if (canManage || key === 'sessions') columns.push({
    title: translate("Actions"), key: 'actions', render: (_, row) => <Space>
      {key === 'sessions' && <Button onClick={() => setAttendanceSession(row)}>{translate("Attendance")}</Button>}
      {canManage && row.active && <>
        <Button onClick={() => open(row)}>{translate("Edit")}</Button>
        <Popconfirm title={translate("Archive this record?")} onConfirm={() => archive(row)}><Button danger>{translate("Archive")}</Button></Popconfirm>
      </>}
    </Space>,
  });

  return <>
    <Typography.Title level={2}>{translate("Learning center")}</Typography.Title>
    <Tabs activeKey={key} onChange={setKey} items={keys.map(name => ({ key: name, label: translate(groups[name].label) }))}
      tabBarExtraContent={canManage && <Button type="primary" disabled={loading || !!error} onClick={() => open('new')}>{translate("Add record")}</Button>} />
    {error && <Alert type="error" showIcon message={translate(error)} action={<Button onClick={() => setRevision(value => value + 1)}>{translate("Retry")}</Button>} />}
    <Table<Row> rowKey="id" loading={loading} dataSource={data[key] ?? []} columns={columns} scroll={{ x: 'max-content' }} />
    {attendanceSession && <SessionAttendance key={attendanceSession.id} sessionId={attendanceSession.id}
      topic={String(attendanceSession.topic)} onClose={() => setAttendanceSession(null)} />}
    <Modal title={translate(editing === 'new' ? 'Add record' : 'Edit record')} open={!!editing} forceRender
      confirmLoading={saving} onOk={() => form.submit()} onCancel={() => { if (!saving) setEditing(null); }}>
      <Form form={form} layout="vertical" onFinish={save}>
        {group.fields.map(field => <Form.Item key={field.key} name={field.key} label={translate(field.label)} rules={[{ required: true }]}>
          {field.source ? <Select showSearch optionFilterProp="label" options={data[field.source]?.filter(row => row.active).map(row => ({ value: row.id, label: row.name }))} />
            : field.type === 'number' ? <InputNumber min={1} precision={0} />
            : <Input type={field.type === 'date' ? 'datetime-local' : 'text'} maxLength={200} />}
        </Form.Item>)}
      </Form>
    </Modal>
  </>;
}
