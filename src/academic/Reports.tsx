import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form, Input, Select, Space, Statistic, Table, Tabs, Typography } from 'antd';
import { api, errorMessage } from '@/services/academic';
type Row = Record<string, string | number | boolean | null>;
interface Options { classes: { id: string; name: string }[]; branches: { id: string; name: string }[]; students: { id: string; name: string }[]; canFinance: boolean }
interface Report { entries?: Row[]; homework?: Row[]; quizzes?: Row[]; charges?: Row[]; summary: Record<string, number | null> }
const labels: Record<string,string> = { studentName: 'Student', className: 'Class', startsAt: 'Session date', topic: 'Topic', status: 'Status', lateMinutes: 'Late minutes', makeup: 'Makeup',
  title: 'Title', submittedAt: 'Submitted', late: 'Late', versionCount: 'Versions', score: 'Published score', maxScore: 'Maximum', description: 'Description', dueDate: 'Due',
  total: 'Total', received: 'Received', refunded: 'Refunded', paid: 'Net paid', balance: 'Outstanding', overdue: 'Overdue',
  present: 'Present', excused: 'Excused absence', absent: 'Unexcused absence', attendanceRate: 'Attendance rate (%)',
  submissions: 'Submitted homework', lateSubmissions: 'Late homework', publishedGrades: 'Published grades', completedAttempts: 'Completed attempts', releasedAttempts: 'Released attempts',
  charges: 'Active charges', voided: 'Voided charges', overdueBalance: 'Overdue outstanding' };
const money = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
export default function Reports() {
  const { t: translate } = useTranslation();
  const [form] = Form.useForm();
  const [options, setOptions] = useState<Options | null>(null);
  const [kind, setKind] = useState('attendance');
  const [filters, setFilters] = useState<Record<string,string>>({});
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState('');
  const [optionsError, setOptionsError] = useState('');
  const [loading, setLoading] = useState(true);
  const [revision, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController(); setOptionsError('');
    api<Options>('/api/v1/reports/options', { signal: controller.signal }).then(value => { if (!controller.signal.aborted) setOptions(value); })
      .catch(error => { if (!controller.signal.aborted) { setOptions(null); setOptionsError(errorMessage(error)); } });
    return () => controller.abort();
  }, [revision]);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError(''); setReport(null);
    const query = new URLSearchParams(Object.entries(filters).filter(([,value]) => !!value));
    api<Report>('/api/v1/reports/' + kind + '?' + query, { signal: controller.signal })
      .then(value => { if (!controller.signal.aborted) setReport(value); })
      .catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [kind, filters, revision]);
  const table = (data: Row[], keys: string[]) => <Table<Row> loading={loading} dataSource={data} scroll={{ x: 'max-content' }}
    rowKey={row => String(row.id ?? row.sessionId) + ':' + row.studentId} columns={keys.map(key => ({ title: translate(labels[key] ?? key),
      render: (_, row) => {
        const value = row[key];
        if (value === null || value === undefined) return key === 'score' ? translate('Awaiting publication') : '—';
        if (typeof value === 'boolean') return translate(value ? 'Yes' : 'No');
        if (['startsAt','submittedAt'].includes(key)) return new Date(value).toLocaleString();
        if (kind === 'finance' && typeof value === 'number') return money(value);
        return key === 'status' && typeof value === 'string' ? translate(`status.${value}`, { defaultValue: value }) : String(value);
      } }))} />;
  return <div className="academic-page">
    <div className="academic-heading"><Typography.Title level={2}>{translate("Reports")}</Typography.Title><Button loading={loading} onClick={() => refresh(value => value + 1)}>{translate("Refresh reports")}</Button></div>
    <Card>
      <Form form={form} layout="inline" onFinish={setFilters} style={{ marginBottom: 16 }}>
        <Space wrap align="start">
          {(['branches','classes','students'] as const).map((key, index) => <Form.Item key={key} name={['branchId','classId','studentId'][index]} label={translate(['Branch','Class','Student'][index])}>
            <Select allowClear showSearch optionFilterProp="label" style={{ minWidth: 170 }} options={options?.[key].map(row => ({ value: row.id, label: row.name }))} />
          </Form.Item>)}
          <Form.Item name="from" label={translate("From")}><Input type="date" /></Form.Item><Form.Item name="to" label={translate("To")}><Input type="date" /></Form.Item>
          <Button type="primary" htmlType="submit">{translate("Apply filters")}</Button><Button onClick={() => { form.resetFields(); setFilters({}); }}>{translate("Clear filters")}</Button>
        </Space>
      </Form>
      <Tabs activeKey={kind} onChange={setKind} items={[{ key: 'attendance', label: translate("Attendance") }, { key: 'learning', label: translate("Learning results") },
        ...(options?.canFinance ? [{ key: 'finance', label: translate("Tuition & debt") }] : [])]} />
      <Alert type="info" style={{ marginBottom: 16 }} message={kind === 'attendance'
        ? translate("Finalized attendance only. Rate = present + late divided by all listed attendance entries, including excused absences and makeup attendance entries. Date filters use the session date.")
        : kind === 'learning' ? translate("Latest submitted homework version per student/assignment; completed quiz attempts are listed separately. Only published grades and released quiz scores are shown. Dates filter submission time.")
        : translate("Date filters select charges by due date. Totals show their current ledger balances, not cash flow within the date range. Voided charges are excluded from totals.")} />
      {optionsError && <Alert type="error" message={translate("Report filters could not load: {{error}}", { error: translate(optionsError) })} />}
      {error && <Alert type="error" message={translate(error)} />}
      {report && <Space wrap size="large" style={{ marginBottom: 24 }}>{Object.entries(report.summary).map(([key,value]) =>
        <Statistic key={key} title={key === 'late' && kind === 'attendance' ? translate("Late") : translate(labels[key] ?? key)} value={value ?? '—'}
          formatter={() => value === null ? '—' : kind === 'finance' && !['charges','voided'].includes(key) ? money(value)
            : key === 'attendanceRate' ? value.toFixed(1) : String(value)} />)}</Space>}
      {kind === 'attendance' && table(report?.entries ?? [], ['studentName','className','startsAt','topic','status','lateMinutes','makeup'])}
      {kind === 'learning' && <><Typography.Title level={5}>{translate("Homework")}</Typography.Title>{table(report?.homework ?? [], ['studentName','className','title','submittedAt','late','versionCount','score','maxScore'])}
        <Typography.Title level={5}>{translate("Quiz attempts")}</Typography.Title>{table(report?.quizzes ?? [], ['studentName','className','title','submittedAt','score','maxScore'])}</>}
      {kind === 'finance' && table(report?.charges ?? [], ['studentName','className','description','dueDate','total','received','refunded','paid','balance','status','overdue'])}
    </Card>
  </div>;
}
