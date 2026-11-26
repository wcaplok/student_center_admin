import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Alert, App, Button, Form, Input, Modal, Select, Space, Table, Tag, Typography } from 'antd';
import { observer } from 'mobx-react-lite';
import { api, body, errorMessage, type Student } from '@/services/academic';
import { centerToday, type Enrollment } from '@/services/enrollments';
import { useStore } from '@/store';

interface ChangeRequest {
  id: string; type: 'pause' | 'withdraw'; studentName: string; className: string; status: string;
  effectiveDate: string; resumeDate: string | null; requestedEffectiveDate: string; requestedResumeDate: string | null;
  reason: string; decisionReason?: string; feePlan?: string; returnPlan?: string; canDecide: boolean; canWithdraw: boolean;
}

export default observer(function EnrollmentChanges({ revision, onChanged }: { revision: number; onChanged: () => void }) {
  const { t: translate } = useTranslation();
  const { UserStore } = useStore();
  const parent = UserStore.hasRole('parent');
  const { message } = App.useApp();
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [deciding, setDeciding] = useState<ChangeRequest | null>(null);
  const [rejecting, setRejecting] = useState<ChangeRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [form] = Form.useForm();
  const [decisionForm] = Form.useForm();
  const type = Form.useWatch('type', form);
  const child = Form.useWatch('studentId', form);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    const read = <T,>(path: string) => api<T>(path, { signal: controller.signal });
    Promise.all([
      read<ChangeRequest[]>('/api/v1/enrollment-requests'),
      parent ? read<Enrollment[]>('/api/v1/enrollments') : Promise.resolve([]),
      parent ? read<{ list: Student[] }>('/api/students?pageSize=100') : Promise.resolve({ list: [] }),
      parent ? read<typeof classes>('/api/v1/classes') : Promise.resolve([]),
    ]).then(([requests, enrollments, students, classes]) => {
      if (controller.signal.aborted) return;
      setRequests(requests); setEnrollments(enrollments); setStudents(students.list); setClasses(classes);
    }).catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision, parent]);
  const mutate = async (suffix: string, input: unknown) => {
    if (busy) return false;
    setBusy(true);
    try {
      await api('/api/v1/enrollment-requests' + suffix, { method: 'POST', body: body(input) });
      message.success(translate("Request updated")); onChanged(); return true;
    } catch (error) { message.error(translate(errorMessage(error))); return false; }
    finally { setBusy(false); }
  };
  return <>
    <Space direction="vertical" style={{ width: '100%', marginBottom: 16 }}>
      <Typography.Text>{translate("Request a study break or withdraw from selected classes. Each class is reviewed by its own branch manager.")}</Typography.Text>
      {parent && <Button type="primary" disabled={loading || !!error} onClick={() => {
        form.resetFields(); form.setFieldsValue({ type: 'pause', effectiveDate: centerToday() }); setCreating(true);
      }}>{translate("Request enrollment change")}</Button>}
      {error && <Alert type="error" message={translate(error)} />}
    </Space>
    <Table<ChangeRequest> rowKey="id" loading={loading} dataSource={error ? [] : requests} scroll={{ x: 'max-content' }} columns={[
      { title: translate("Student / class"), render: (_, row) => <>{row.studentName}<br />{row.className}</> },
      { title: translate("Request"), render: (_, row) => row.type === 'pause' ? 'Study break' : 'Withdraw from class' },
      { title: translate("Dates"), render: (_, row) => <>{row.effectiveDate}{row.resumeDate && <> · Return {row.resumeDate}</>}
        {row.requestedEffectiveDate !== row.effectiveDate && <div>{translate("Originally requested") + " "}{row.requestedEffectiveDate}</div>}
        {row.requestedResumeDate && row.requestedResumeDate !== row.resumeDate && <div>{translate("Originally requested return") + " "}{row.requestedResumeDate}</div>}</> },
      { title: translate("Reason"), dataIndex: 'reason', width: 200 },
      { title: translate("Status"), render: (_, row) => <><Tag>{translate(`status.${row.status}`, { defaultValue: row.status })}</Tag>{row.decisionReason}</> },
      { title: translate("Arrangements"), render: (_, row) => <div style={{ maxWidth: 320, whiteSpace: 'pre-wrap' }}>
        {row.feePlan && <div>Fees · {row.feePlan}</div>}{row.returnPlan && <div>Return · {row.returnPlan}</div>}
      </div> },
      { title: translate("Actions"), render: (_, row) => row.status === 'pending' && <Space wrap>
        {row.canDecide && <>
          <Button disabled={busy} onClick={() => {
            decisionForm.resetFields(); decisionForm.setFieldsValue({ effectiveDate: row.effectiveDate < centerToday() ? centerToday() : row.effectiveDate,
              resumeDate: row.resumeDate, feePlan: '', returnPlan: '' }); setDeciding(row);
          }}>{translate("Review & approve")}</Button>
          <Button disabled={busy} onClick={() => { setRejectReason(''); setRejecting(row); }}>{translate("Reject")}</Button>
        </>}
        {row.canWithdraw && <Button disabled={busy} onClick={() => void mutate('/' + row.id + '/withdraw', {})}>{translate("Withdraw request")}</Button>}
      </Space> },
    ]} />
    <Modal title={translate("Request enrollment change")} open={creating} confirmLoading={busy} onCancel={() => { if (!busy) setCreating(false); }} onOk={() => form.submit()}>
      <Form name="enrollment-change-request" form={form} layout="vertical" onFinish={async values => { if (await mutate('', values)) setCreating(false); }}>
        <Form.Item label={translate("Child")} name="studentId" rules={[{ required: true }]}><Select
          onChange={() => form.setFieldValue('enrollmentIds', [])} options={students.map(row => ({ value: row.id, label: row.fullName }))} /></Form.Item>
        <Form.Item label={translate("Classes")} name="enrollmentIds" rules={[{ required: true, type: 'array', min: 1 }]}><Select mode="multiple" disabled={!child}
          options={enrollments.filter(row => row.studentId === child && row.active && row.status !== 'withdrawn')
            .map(row => ({ value: row.id, label: `${classes.find(group => group.id === row.classId)?.name ?? row.classId} · ${row.status}` }))} /></Form.Item>
        <Form.Item label={translate("Request type")} name="type" rules={[{ required: true }]}><Select options={[
          { value: 'pause', label: translate("Study break / preserve enrollment") }, { value: 'withdraw', label: translate("Withdraw from selected classes") },
        ]} /></Form.Item>
        <Form.Item label={translate("Effective date")} name="effectiveDate" rules={[{ required: true }]}><Input type="date" min={centerToday()} /></Form.Item>
        {type === 'pause' && <Form.Item label={translate("Return date (first day back)")} name="resumeDate" rules={[{ required: true }]}><Input type="date" min={centerToday()} /></Form.Item>}
        <Form.Item label={translate("Reason")} name="reason" rules={[{ required: true, whitespace: true }]}><Input.TextArea maxLength={1000} /></Form.Item>
        <Typography.Text type="secondary">{translate("Dates use the center time zone, Asia/Bangkok. A study break reserves the place in class.")}</Typography.Text>
      </Form>
    </Modal>
    <Modal title={translate("Review enrollment change")} open={!!deciding} confirmLoading={busy} onCancel={() => { if (!busy) setDeciding(null); }} onOk={() => decisionForm.submit()}>
      <Typography.Paragraph>{deciding?.studentName} · {deciding?.className}<br />{deciding?.reason}</Typography.Paragraph>
      <Form name="enrollment-change-decision" form={decisionForm} layout="vertical" onFinish={async values => {
        if (deciding && await mutate('/' + deciding.id + '/decision', { ...values, status: 'approved' })) setDeciding(null);
      }}>
        <Form.Item label={translate("Approved effective date")} name="effectiveDate" rules={[{ required: true }]}><Input type="date" min={centerToday()} /></Form.Item>
        {deciding?.type === 'pause' && <Form.Item label={translate("Return date (first day back)")} name="resumeDate" rules={[{ required: true }]}><Input type="date" min={centerToday()} /></Form.Item>}
        <Form.Item label={translate("Fee arrangement")} name="feePlan" rules={[{ required: true, whitespace: true }]}><Input.TextArea maxLength={2000} /></Form.Item>
        {deciding?.type === 'pause' && <Form.Item label={translate("Return plan")} name="returnPlan" rules={[{ required: true, whitespace: true }]}><Input.TextArea maxLength={2000} /></Form.Item>}
        <Typography.Text type="secondary">{translate("Record any agreed tuition adjustment or refund in Tuition & payments.")}</Typography.Text>
      </Form>
    </Modal>
    <Modal title={translate("Reject enrollment change")} open={!!rejecting} confirmLoading={busy} okButtonProps={{ disabled: !rejectReason.trim() }}
      onCancel={() => { if (!busy) setRejecting(null); }} onOk={async () => {
        if (rejecting && await mutate('/' + rejecting.id + '/decision', { status: 'rejected', reason: rejectReason })) setRejecting(null);
      }}><Input.TextArea aria-label={translate("Rejection reason")} maxLength={1000} value={rejectReason} onChange={event => setRejectReason(event.target.value)} /></Modal>
  </>;
});
