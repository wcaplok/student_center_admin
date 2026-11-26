import { useTranslation } from 'react-i18next';
import NotificationCenter from './components/NotificationCenter';
import { useEffect, useState } from 'react';
import { Alert, App, Button, Card, Form, Input, Modal, Select, Space, Table, Tabs, Tag, Typography } from 'antd';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/store';
import { api, body, errorMessage, type Student } from '@/services/academic';
import { canAttendSession, type Enrollment } from '@/services/enrollments';
import EnrollmentChanges from './components/EnrollmentChanges';

interface Session { id: string; classId: string; topic: string; startsAt: string; active: boolean }
interface Request {
  id: string; studentId: string; studentName: string; sessionLabel: string; status: string; reason: string;
  decisionReason?: string; requestedBy: string;
}
interface Absence { studentId: string; sourceSessionId: string; studentName: string; sessionLabel: string }
interface Booking extends Absence { id: string; targetLabel: string; targetSessionId: string; status: string; cancelReason?: string }

export default observer(function LearningRequests() {
  const { t: translate } = useTranslation();
  const { UserStore } = useStore();
  const { message } = App.useApp();
  const role = UserStore.userInfo?.roles[0];
  const family = role === 'parent' || role === 'student';
  const approver = ['admin', 'manager', 'teacher'].includes(role || '');
  const [requests, setRequests] = useState<Request[]>([]);
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const [requestOpen, setRequestOpen] = useState(false);
  const [rejection, setRejection] = useState<Request | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [selectedAbsence, setSelectedAbsence] = useState<Absence | null>(null);
  const [options, setOptions] = useState<{ id: string; label: string }[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [optionError, setOptionError] = useState('');
  const [targetSessionId, setTargetSessionId] = useState<string>();
  const [form] = Form.useForm();
  const studentId = Form.useWatch('studentId', form);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [confirmBooking, setConfirmBooking] = useState<Booking | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const read = <T,>(path: string) => api<T>(`/api/v1/${path}`, { signal: controller.signal });
    setLoading(true); setError('');
    Promise.all([
      read<Request[]>('leave-requests'), read<Booking[]>('makeup-bookings'),
      family ? read<Absence[]>('makeup-absences') : Promise.resolve([]),
      role === 'parent' ? api<{ list: Student[] }>('/api/students?pageSize=100', { signal: controller.signal }) : Promise.resolve({ list: [] }),
      role === 'parent' ? read<Session[]>('sessions') : Promise.resolve([]),
      role === 'parent' ? read<typeof enrollments>('enrollments') : Promise.resolve([]),
    ]).then(([requests, bookings, absences, students, sessions, enrollments]) => {
      if (controller.signal.aborted) return;
      setRequests(requests); setBookings(bookings); setAbsences(absences);
      setStudents(students.list); setSessions(sessions); setEnrollments(enrollments);
    }).catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [family, role, revision]);

  useEffect(() => {
    if (!selectedAbsence) return;
    const controller = new AbortController();
    setOptions([]); setTargetSessionId(undefined); setOptionError(''); setOptionsLoading(true);
    const query = new URLSearchParams({ studentId: selectedAbsence.studentId, sourceSessionId: selectedAbsence.sourceSessionId });
    api<typeof options>(`/api/v1/makeup-options?${query}`, { signal: controller.signal })
      .then(rows => { if (!controller.signal.aborted) setOptions(rows); })
      .catch(error => { if (!controller.signal.aborted) setOptionError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setOptionsLoading(false); });
    return () => controller.abort();
  }, [selectedAbsence]);

  const mutate = async (path: string, data: unknown = {}) => {
    if (busy) return false;
    setBusy(true);
    try {
      await api(`/api/v1/${path}`, { method: 'POST', body: body(data) });
      setRevision(value => value + 1); message.success(translate("Saved")); return true;
    } catch (error) { message.error(translate(errorMessage(error))); return false; }
    finally { setBusy(false); }
  };
  const requestColumns = [
    { title: translate("Student"), dataIndex: 'studentName' }, { title: translate('Session'), dataIndex: 'sessionLabel' },
    { title: translate("Reason"), dataIndex: 'reason' },
    { title: translate("Status"), render: (_: unknown, row: Request) => <><Tag>{translate(`status.${row.status}`, { defaultValue: row.status })}</Tag>{row.decisionReason}</> },
    { title: translate("Actions"), render: (_: unknown, row: Request) => row.status === 'pending' && <Space wrap>
      {approver && <>
        <Button disabled={busy} onClick={() => void mutate(`leave-requests/${row.id}/decision`, { status: 'approved' })}>{translate("Approve")}</Button>
        <Button disabled={busy} onClick={() => { setRejectReason(''); setRejection(row); }}>{translate("Reject")}</Button>
      </>}
      {role === 'parent' && row.requestedBy === UserStore.userInfo?.id &&
        <Button disabled={busy} onClick={() => void mutate(`leave-requests/${row.id}/withdraw`)}>{translate("Withdraw")}</Button>}
    </Space> },
  ];
  const bookedAbsence = (absence: Absence) => bookings.find(row => row.studentId === absence.studentId &&
    row.sourceSessionId === absence.sourceSessionId && row.status !== 'cancelled');

  return <div className="academic-page">
    <div className="academic-heading"><div><Typography.Title level={2}>{translate("Leave & makeup")}</Typography.Title>
      <Typography.Text type="secondary">{translate("Request an absence, follow approval and attend a makeup session in another class.")}</Typography.Text></div>
      <Space wrap><Button loading={loading} onClick={() => setRevision(value => value + 1)}>{translate("Refresh")}</Button>
        {role === 'parent' && <Button type="primary" disabled={loading || !!error} onClick={() => { form.resetFields(); setRequestOpen(true); }}>{translate("Request leave")}</Button>}
      </Space>
    </div>
    {error ? <Alert type="error" showIcon message={translate(error)} /> : <Card>
      <Tabs items={[
        { key: 'leave', label: translate("Leave requests"), children: <Table<Request> rowKey="id" loading={loading} dataSource={requests} columns={requestColumns} scroll={{ x: 'max-content' }} /> },
        ...(['admin', 'manager', 'parent', 'student'].includes(role || '') ? [{
          key: 'enrollment-changes', label: translate('Study breaks & withdrawal'), children: <EnrollmentChanges revision={revision} onChanged={() => setRevision(value => value + 1)} />,
        }] : []),
        ...(family ? [{ key: 'absences', label: translate("Makeup eligibility"), children: <Table<Absence>
          rowKey={row => `${row.sourceSessionId}:${row.studentId}`} loading={loading} dataSource={absences} scroll={{ x: 'max-content' }}
          columns={[{ title: translate("Student"), dataIndex: 'studentName' }, { title: translate("Original absence"), dataIndex: 'sessionLabel' },
            { title: translate("Makeup"), render: (_, row) => bookedAbsence(row) ? <Tag>{translate(`status.${bookedAbsence(row)?.status ?? ''}`, { defaultValue: bookedAbsence(row)?.status ?? '' })}</Tag> :
              <Button disabled={busy} onClick={() => setSelectedAbsence(row)}>{translate("Choose session")}</Button> }]} /> }] : []),
        { key: 'bookings', label: translate("Makeup bookings"), children: <Table<Booking> rowKey="id" loading={loading} dataSource={bookings} scroll={{ x: 'max-content' }}
          columns={[{ title: translate("Student"), dataIndex: 'studentName' }, { title: translate("Original absence"), dataIndex: 'sessionLabel' },
            { title: translate("Makeup session"), dataIndex: 'targetLabel' }, { title: translate("Status"), render: (_, row) => <><Tag>{translate(`status.${row.status}`, { defaultValue: row.status })}</Tag>{row.cancelReason}</> },
            { title: translate("Actions"), render: (_, row) => row.status === 'booked' && (family || ['admin', 'manager'].includes(role || '')) &&
              <Button disabled={busy} danger onClick={() => setConfirmBooking(row)}>{translate("Cancel booking")}</Button> }]} /> },
        { key: 'notifications', forceRender: true, label: translate('Notifications') + ' (' + unreadCount + ')', children: <NotificationCenter onUnreadChange={setUnreadCount} /> },
      ]} />
    </Card>}
    <Modal title={translate("Request leave for a session")} open={requestOpen} confirmLoading={busy} onCancel={() => { if (!busy) setRequestOpen(false); }}
      onOk={() => form.submit()}>
      <Form form={form} layout="vertical" onFinish={async values => { if (await mutate('leave-requests', values)) setRequestOpen(false); }}>
        <Form.Item label={translate("Child")} name="studentId" rules={[{ required: true }]}><Select onChange={() => form.setFieldValue('sessionId', undefined)}
          options={students.map(row => ({ value: row.id, label: row.fullName }))} /></Form.Item>
        <Form.Item label={translate("Session")} name="sessionId" rules={[{ required: true }]}><Select showSearch optionFilterProp="label" disabled={!studentId}
          options={sessions.filter(row => row.active && Date.parse(row.startsAt) > Date.now() &&
            enrollments.some(entry => canAttendSession(entry, row.startsAt) && entry.studentId === studentId && entry.classId === row.classId))
            .map(row => ({ value: row.id, label: `${row.topic} · ${new Date(row.startsAt).toLocaleString()}` }))} /></Form.Item>
        <Form.Item label={translate("Reason")} name="reason" rules={[{ required: true, whitespace: true }]}><Input.TextArea maxLength={1000} /></Form.Item>
      </Form>
    </Modal>
    <Modal title={translate("Reject leave request")} open={!!rejection} confirmLoading={busy} onCancel={() => { if (!busy) setRejection(null); }}
      okButtonProps={{ disabled: !rejectReason.trim() }} onOk={async () => {
        if (rejection && await mutate(`leave-requests/${rejection.id}/decision`, { status: 'rejected', reason: rejectReason })) setRejection(null);
      }}><Input.TextArea aria-label={translate("Rejection reason")} maxLength={1000} value={rejectReason} onChange={event => setRejectReason(event.target.value)} /></Modal>
    <Modal title={translate("Choose a makeup session")} open={!!selectedAbsence} confirmLoading={busy} okButtonProps={{ disabled: !targetSessionId || optionsLoading }}
      onCancel={() => { if (!busy) setSelectedAbsence(null); }} onOk={async () => {
        if (selectedAbsence && await mutate('makeup-bookings', { studentId: selectedAbsence.studentId,
          sourceSessionId: selectedAbsence.sourceSessionId, targetSessionId })) setSelectedAbsence(null);
      }}>
      <Typography.Paragraph>{selectedAbsence?.studentName} · {selectedAbsence?.sessionLabel}</Typography.Paragraph>
      <Typography.Paragraph type="secondary">{translate("Choose an available session in another class at the same branch, on the same course and lesson topic.")}</Typography.Paragraph>
      {optionError && <Alert type="error" message={translate(optionError)} />}
      <Select style={{ width: '100%' }} loading={optionsLoading} value={targetSessionId} onChange={setTargetSessionId}
        options={options.map(row => ({ value: row.id, label: row.label }))} notFoundContent={optionsLoading ? translate("Loading…") : translate("No suitable sessions available")} />
    </Modal>
    <Modal title={translate("Cancel makeup booking?")} open={!!confirmBooking} confirmLoading={busy} onCancel={() => { if (!busy) setConfirmBooking(null); }}
      onOk={async () => { if (confirmBooking && await mutate(`makeup-bookings/${confirmBooking.id}/cancel`)) setConfirmBooking(null); }}>{translate("The reserved seat will be released. You can choose another eligible session before it starts.")}</Modal>
  </div>;
});
