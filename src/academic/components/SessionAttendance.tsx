import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Alert, Button, Input, InputNumber, Modal, Select, Space, Table, Tag, Typography } from 'antd';
import { api, body, errorMessage } from '@/services/academic';

const labels = { unmarked: 'Not marked', present: 'Present', late: 'Late', excused: 'Excused absence', absent: 'Unexcused absence' };
type Entry = { studentId: string; name: string; status: keyof typeof labels; lateMinutes: number | null; note: string; makeupBookingId?: string | null; leaveReason?: string | null; makeupStatus?: string | null };
type Attendance = { version?: number; finalizedAt: string | null; taughtContent: string; entries: Entry[]; canEdit: boolean };

export default function SessionAttendance({ sessionId, topic, onClose }: { sessionId: string; topic: string; onClose: () => void }) {
  const { t: translate } = useTranslation();
  const endpoint = `/api/v1/sessions/${sessionId}/attendance`;
  const [attendance, setAttendance] = useState<Attendance>();
  const [error, setError] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    api<Attendance>(endpoint).then(result => { if (active) setAttendance(result); },
      error => { if (active) setError(errorMessage(error)); });
    return () => { active = false; };
  }, [endpoint, reload]);

  const update = (id: string, changes: Partial<Entry>) => setAttendance(current => current && ({
    ...current, entries: current.entries.map(row => row.studentId === id ? { ...row, ...changes } : row),
  }));
  const submit = async (finalize: boolean) => {
    if (!attendance?.canEdit || busy) return;
    setBusy(true);
    setError('');
    try {
      setAttendance(await api<Attendance>(finalize ? `${endpoint}/finalize` : endpoint, {
        method: finalize ? 'POST' : 'PUT',
        body: body({ version: attendance.version, taughtContent: attendance.taughtContent, entries: attendance.entries, reason }),
      }));
      setReason('');
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  const editable = attendance?.canEdit && !busy;
  return <Modal title={`${translate("Attendance")} · ${topic}`} open width={880} onCancel={() => { if (!busy) onClose(); }}
    footer={<Space wrap>
      <Button disabled={busy} onClick={onClose}>{translate("Close")}</Button>
      {attendance?.canEdit && <Button loading={busy} disabled={!!attendance.finalizedAt && !reason.trim()} onClick={() => void submit(false)}>
        {translate(attendance.finalizedAt ? 'Save correction' : 'Save draft')}
      </Button>}
      {attendance?.canEdit && !attendance.finalizedAt && <Button type="primary" loading={busy}
        disabled={!attendance.taughtContent.trim() || attendance.entries.some(row => row.status === 'unmarked')}
        onClick={() => void submit(true)}>{translate("Finalize attendance")}</Button>}
    </Space>}>
    {error && <Alert type="error" showIcon message={translate(error)} action={<Button disabled={busy} onClick={() => {
      setError(''); setAttendance(undefined); setReload(value => value + 1);
    }}>{translate("Reload")}</Button>} />}
    {!attendance && !error && <Typography.Paragraph>{translate("Loading attendance…")}</Typography.Paragraph>}
    {attendance && <Space direction="vertical" style={{ width: '100%' }}>
      <Tag color={attendance.finalizedAt ? 'green' : undefined}>{translate(attendance.finalizedAt ? 'Finalized' : 'Pending')}</Tag>
      <Input.TextArea aria-label={translate("Lesson content")} placeholder={translate("Lesson content")} rows={3} maxLength={4000} value={attendance.taughtContent}
        readOnly={!editable} onChange={event => setAttendance({ ...attendance, taughtContent: event.target.value })} />
      <Table<Entry> size="small" pagination={false} rowKey="studentId" dataSource={attendance.entries} scroll={{ x: 'max-content' }}
        columns={[
          { title: translate("Student"), render: (_, row) => <>{row.name}{row.makeupBookingId && <Tag color="blue">{translate("Makeup")}</Tag>}
            {row.leaveReason && <div><Tag color="orange">{translate("Leave approved")}</Tag>{row.leaveReason}</div>}
            {row.makeupStatus && <div><Tag color={row.makeupStatus === 'completed' ? 'green' : 'blue'}>{translate("Makeup")} · {translate(row.makeupStatus)}</Tag></div>}</> },
          { title: translate("Status"), render: (_, row) => attendance.canEdit ? <Select aria-label={translate("Attendance for {{name}}", { name: row.name })} value={row.status}
            disabled={!editable} style={{ minWidth: 165 }}
            options={Object.entries(labels).map(([value, label]) => ({ value, label: translate(label) }))}
            onChange={status => update(row.studentId, { status, lateMinutes: status === 'late' ? row.lateMinutes : null })} /> : translate(labels[row.status]) },
          { title: translate("Minutes late"), render: (_, row) => attendance.canEdit && row.status === 'late' ?
            <InputNumber aria-label={translate("Minutes late for {{name}}", { name: row.name })} disabled={!editable} min={1} max={1440} precision={0}
              value={row.lateMinutes} onChange={lateMinutes => update(row.studentId, { lateMinutes })} /> : row.lateMinutes ?? '—' },
          { title: translate("Note"), render: (_, row) => attendance.canEdit ?
            <Input aria-label={translate("Note for {{name}}", { name: row.name })} disabled={!editable} maxLength={500} value={row.note}
              onChange={event => update(row.studentId, { note: event.target.value })} /> : row.note || '—' },
        ]} />
      {attendance.canEdit && attendance.finalizedAt && <Input aria-label={translate("Correction reason")} placeholder={translate("Correction reason (required)")}
        disabled={!editable} maxLength={500} value={reason} onChange={event => setReason(event.target.value)} />}
    </Space>}
  </Modal>;
}
