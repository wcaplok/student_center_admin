import { useTranslation } from 'react-i18next';
import { centerToday } from '@/services/enrollments';
import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Checkbox, Form, Input, InputNumber, Modal, Select, Space, Table, Tabs, Tag, Typography } from 'antd';
import { api, body, errorMessage } from '@/services/academic';
import type { BillingDiscount, BillingItem, BillingPlan, BillingPreview, BillingRun } from '@/services/billing';

import { systemSettingsPath, type SystemSettings } from '@/services/systemSettings';

const money = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
const modes = [{ value: 'fixed_period', label: 'Fixed amount per period' }, { value: 'per_session', label: 'Rate × eligible scheduled sessions' }];
const policy = (mode?: string) => mode === 'fixed_period'
  ? 'Fixed amount: only students participating at the end of the first billing day are eligible. No automatic proration. Mid-period admissions and later changes need separate ledger adjustments.'
  : 'Per session: count active scheduled sessions during the period while the student is participating. Exclude approved study breaks and dates after withdrawal. Ordinary absences do not reduce fees; makeup students are not billed in the receiving class.';

export default function Billing({ classes, onGenerated }: {
  classes: { id: string; name: string; active: boolean }[]; onGenerated: () => void;
}) {
  const { t: translate } = useTranslation();
  const today = centerToday();
  const [year, month] = today.split('-').map(Number);
  const periodEnd = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
  const [tuitionMode, setTuitionMode] = useState<SystemSettings['tuitionMode']>('per_session');
  const [plans, setPlans] = useState<BillingPlan[]>([]);
  const [runs, setRuns] = useState<BillingRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [editorError, setEditorError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [editing, setEditing] = useState<BillingPlan | 'new' | null>(null);
  const [archiving, setArchiving] = useState<BillingPlan | null>(null);
  const [archiveReason, setArchiveReason] = useState('');
  const [preview, setPreview] = useState<BillingPreview | null>(null);
  const [result, setResult] = useState<BillingRun | null>(null);
  const [discounts, setDiscounts] = useState<BillingDiscount[]>([]);
  const [dirty, setDirty] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [planForm] = Form.useForm();
  const [batchForm] = Form.useForm();
  const requestId = useRef('');
  const chosenId = Form.useWatch('planId', batchForm) as string | undefined;
  const chosen = plans.find(row => row.id === chosenId);
  const planMode = Form.useWatch('mode', planForm) as string | undefined;
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    Promise.all([api<BillingPlan[]>('/api/v1/billing-plans', { signal: controller.signal }),
      api<BillingRun[]>('/api/v1/billing/runs', { signal: controller.signal }),
      api<Pick<SystemSettings, 'tuitionMode'>>(systemSettingsPath, { signal: controller.signal })])
      .then(([plans, runs, settings]) => { if (!controller.signal.aborted) { setPlans(plans); setRuns(runs); setTuitionMode(settings.tuitionMode); } })
      .catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [refresh]);
  const openPlan = (plan: BillingPlan | 'new') => {
    setEditing(plan); setEditorError(''); planForm.resetFields();
    planForm.setFieldsValue(plan === 'new' ? { mode: tuitionMode } : plan);
  };
  const updateDiscount = (row: BillingItem, change: Partial<BillingDiscount>) => {
    setDiscounts(current => {
      const old = current.find(value => value.studentId === row.studentId) ?? { studentId: row.studentId, amount: 0, reason: '' };
      return [...current.filter(value => value.studentId !== row.studentId), { ...old, ...change }];
    });
    setDirty(true); setReviewed(false);
  };
  const historyColumns = [
    { title: translate("Student"), dataIndex: 'studentName' }, { title: translate("Units"), dataIndex: 'units' },
    { title: translate("Base"), render: (_: unknown, row: BillingItem) => money(row.baseAmount) },
    { title: translate("Discount"), render: (_: unknown, row: BillingItem) => <>{money(row.discount)}<br />{row.discountReason}</> },
    { title: translate("Charge"), render: (_: unknown, row: BillingItem) => money(row.amount) },
    { title: translate("Status"), render: (_: unknown, row: BillingItem) => <><Tag>{translate(`status.${row.status}`, { defaultValue: row.status })}</Tag>{row.reason}</> },
  ];
  return <>
    <Space wrap style={{ marginBottom: 16 }}><Button loading={loading} disabled={busy} onClick={() => setRefresh(value => value + 1)}>{translate("Refresh billing")}</Button></Space>
    {error && <Alert type="error" showIcon message={translate(error)} />}
    <Tabs defaultActiveKey="plans" items={[
      { key: 'plans', label: translate("Billing plans"), children: <>
        <Button type="primary" disabled={busy || loading || !!error} style={{ marginBottom: 16 }} onClick={() => openPlan('new')}>{translate("Create billing plan")}</Button>
        <Table<BillingPlan> rowKey="id" dataSource={plans} loading={loading} scroll={{ x: 'max-content' }} columns={[
          { title: translate("Plan"), dataIndex: 'name' }, { title: translate("Class"), dataIndex: 'className' },
          { title: translate("Calculation"), render: (_, row) => translate(modes.find(mode => mode.value === row.mode)?.label ?? row.mode) },
          { title: translate("Rate"), render: (_, row) => money(row.rate) },
          { title: translate("Status"), render: (_, row) => <Tag>{row.active ? translate("Active") : translate("Archived")}</Tag> },
          { title: translate("Actions"), render: (_, row) => row.active && <Space><Button disabled={busy} onClick={() => openPlan(row)}>{translate("Edit plan")}</Button>
            <Button danger disabled={busy} onClick={() => { setArchiving(row); setArchiveReason(''); setEditorError(''); }}>{translate("Archive plan")}</Button></Space> },
        ]} />
      </> },
      { key: 'generate', label: translate("Generate charges"), children: <>
        <Alert type="info" showIcon message={translate("Preview first, then confirm")}
          description={translate("This creates amounts due, not payment transactions. Existing generated or waived periods are never generated twice, even after voiding a charge. Review any manual charges separately.")} style={{ marginBottom: 16 }} />
        <Form name="billing-batch" form={batchForm} initialValues={{ periodStart: today.slice(0, 7) + '-01', periodEnd, dueDate: today }} layout="vertical" disabled={busy || loading} onValuesChange={() => {
          setPreview(null); setResult(null); setDiscounts([]); setDirty(false); setReviewed(false);
        }} onFinish={async values => {
          setBusy(true); setError(''); setReviewed(false);
          try {
            const value = await api<BillingPreview>('/api/v1/billing/preview', { method: 'POST',
              body: body({ ...values, discounts: discounts.filter(row => row.amount > 0) }) });
            setPreview(value); setResult(null); setDirty(false); requestId.current = crypto.randomUUID();
          } catch (error) { setError(errorMessage(error)); setPreview(null); }
          finally { setBusy(false); }
        }}>
          <Form.Item name="planId" label={translate("Billing plan")} rules={[{ required: true }]}><Select
            options={plans.filter(row => row.active && classes.some(group => group.id === row.classId && group.active))
              .map(row => ({ value: row.id, label: row.className + ' · ' + row.name }))} /></Form.Item>
          {chosen && <Typography.Paragraph>{policy(chosen.mode)}{" " + translate("Rate:") + " "}{money(chosen.rate)}.</Typography.Paragraph>}
          <Space wrap align="start">
            <Form.Item name="periodStart" label={translate("Period start (inclusive)")} rules={[{ required: true }]}><Input type="date" /></Form.Item>
            <Form.Item name="periodEnd" label={translate("Period end (inclusive)")} rules={[{ required: true }]}><Input type="date" /></Form.Item>
            <Form.Item name="dueDate" label={translate("Due date")} rules={[{ required: true }]}><Input type="date" /></Form.Item>
          </Space>
          <Form.Item><Button htmlType="submit" loading={busy} disabled={loading || !!result}>{dirty ? 'Recalculate preview' : 'Preview charges'}</Button></Form.Item>
        </Form>
        {preview && !result && <>
          <Typography.Paragraph>{preview.chargeCount} charge(s), {preview.waivedCount} waiver(s) · Total to create: <strong>{money(preview.total)}</strong></Typography.Paragraph>
          {dirty && <Alert type="warning" message={translate("Discounts changed. Recalculate and review before confirming.")} />}
          <Table<BillingItem> rowKey="studentId" dataSource={preview.items}
            expandable={{ expandedRowRender: row => row.eligibilityAsOf
              ? <Typography.Paragraph>{translate("Participation snapshot:") + " "}{new Date(row.eligibilityAsOf).toLocaleString()}</Typography.Paragraph>
              : <ul>{row.sessionDetails.map(session => <li key={session.id}>{new Date(session.startsAt).toLocaleString()}</li>)}</ul> }}
            scroll={{ x: 'max-content' }} columns={[
            { title: translate("Student"), dataIndex: 'studentName' }, { title: translate("Units"), dataIndex: 'units' },
            { title: translate("Base"), render: (_, row) => money(row.baseAmount) },
            { title: translate("Discount (VND)"), render: (_, row) => ['ready', 'waived'].includes(row.status) ? <InputNumber min={0} max={row.baseAmount} precision={0}
              aria-label={'Discount for ' + row.studentName} disabled={busy}
              value={discounts.find(value => value.studentId === row.studentId)?.amount ?? row.discount}
              onChange={value => updateDiscount(row, { amount: value ?? 0 })} /> : '—' },
            { title: translate("Discount reason"), render: (_, row) => ['ready', 'waived'].includes(row.status) ? <Input maxLength={200}
              aria-label={'Discount reason for ' + row.studentName} disabled={busy}
              value={discounts.find(value => value.studentId === row.studentId)?.reason ?? row.discountReason}
              onChange={e => updateDiscount(row, { reason: e.target.value })} /> : '—' },
            { title: translate("Charge"), render: (_, row) => money(row.amount) },
            { title: translate("Status"), render: (_, row) => <><Tag>{translate(`status.${row.status}`, { defaultValue: row.status })}</Tag>{row.reason}
              {row.manualChargeIds.length > 0 && <Alert type="warning" message={row.manualChargeIds.length + ' manual charge(s) due within this period; check for overlap.'} />}</> },
          ]} />
          <Checkbox checked={reviewed} disabled={dirty || busy} onChange={e => setReviewed(e.target.checked)}>{translate("I reviewed the calculation policy, discounts and existing manual charges.")}</Checkbox>
          <div style={{ marginTop: 16 }}><Button type="primary" loading={busy} disabled={dirty || !reviewed || !preview.chargeCount && !preview.waivedCount}
            onClick={async () => {
              if (busy) return;
              setBusy(true); setError('');
              try {
                const saved = await api<BillingRun>('/api/v1/billing/confirm', { method: 'POST',
                  body: body({ planId: preview.planId, periodStart: preview.periodStart, periodEnd: preview.periodEnd, dueDate: preview.dueDate,
                    discounts: preview.discounts, fingerprint: preview.fingerprint, requestId: requestId.current, reviewed: true }) });
                setResult(saved); setRefresh(value => value + 1); onGenerated();
              } catch (error) { setError(errorMessage(error)); }
              finally { setBusy(false); }
            }}>{translate("Confirm billing")}</Button></div>
        </>}
        {result && <><Alert type="success" showIcon message={'Created ' + result.chargeCount + ' charge(s) and recorded ' + result.waivedCount + ' waiver(s). Total ' + money(result.total)} />
          <Table<BillingItem> rowKey="studentId" dataSource={result.items} columns={historyColumns} scroll={{ x: 'max-content' }} />
          <Button onClick={() => { setPreview(null); setResult(null); setDiscounts([]); setReviewed(false); }}>{translate("Prepare another period")}</Button></>}
      </> },
      { key: 'history', label: translate("Billing history"), children: <Table<BillingRun> rowKey="id" dataSource={runs} loading={loading} scroll={{ x: 'max-content' }}
        expandable={{ expandedRowRender: row => <Table<BillingItem> rowKey="studentId" dataSource={row.items} columns={historyColumns} /> }} columns={[
          { title: translate("Created"), render: (_, row) => new Date(row.createdAt).toLocaleString() },
          { title: translate("Class / plan"), render: (_, row) => <>{row.className}<br />{row.planName} · v{row.planRevision}</> },
          { title: translate("Period"), render: (_, row) => row.periodStart + ' – ' + row.periodEnd },
          { title: translate("Charges / waivers"), render: (_, row) => row.chargeCount + ' / ' + row.waivedCount },
          { title: translate("Total"), render: (_, row) => money(row.total) },
        ]} /> },
    ]} />
    <Modal open={!!editing} title={editing === 'new' ? translate("Create billing plan") : 'Edit billing plan'} confirmLoading={busy}
      onCancel={() => { if (!busy) setEditing(null); }} onOk={() => planForm.submit()}>
      {editorError && <Alert type="error" message={editorError} />}
      <Form name="billing-plan-editor" form={planForm} layout="vertical" disabled={busy} onFinish={async values => {
        setBusy(true); setEditorError('');
        try {
          const old = editing && editing !== 'new' ? editing : null;
          await api('/api/v1/billing-plans' + (old ? '/' + old.id : ''), { method: old ? 'PUT' : 'POST', body: body({ ...values, revision: old?.revision }) });
          setEditing(null); setRefresh(value => value + 1); setPreview(null); setResult(null);
        } catch (error) { setEditorError(errorMessage(error)); }
        finally { setBusy(false); }
      }}>
        <Form.Item name="classId" label={translate("Class")} rules={[{ required: true }]}><Select disabled={editing !== 'new'}
          options={classes.filter(row => row.active).map(row => ({ value: row.id, label: row.name }))} /></Form.Item>
        <Form.Item name="name" label={translate("Plan name")} rules={[{ required: true, whitespace: true }]}><Input maxLength={150} /></Form.Item>
        <Form.Item name="mode" label={translate("Calculation")} rules={[{ required: true }]}><Select options={modes.map(mode => ({ ...mode, label: translate(mode.label) }))} /></Form.Item>
        <Typography.Paragraph>{policy(planMode)}</Typography.Paragraph>
        <Form.Item name="rate" label={translate("Rate (VND)")} rules={[{ required: true }]}><InputNumber min={1} max={1000000000} precision={0} style={{ width: '100%' }} /></Form.Item>
      </Form>
    </Modal>
    <Modal title={translate("Archive billing plan")} open={!!archiving} confirmLoading={busy} onCancel={() => { if (!busy) setArchiving(null); }}
      onOk={async () => {
        if (!archiving || busy) return;
        setBusy(true); setEditorError('');
        try {
          await api('/api/v1/billing-plans/' + archiving.id + '/archive', { method: 'POST', body: body({ revision: archiving.revision, reason: archiveReason }) });
          setArchiving(null); setRefresh(value => value + 1); setPreview(null);
        } catch (error) { setEditorError(errorMessage(error)); }
        finally { setBusy(false); }
      }}>
      {editorError && <Alert type="error" message={editorError} />}
      <Typography.Paragraph>{translate("Existing generated charges are retained.")}</Typography.Paragraph>
      <Input.TextArea aria-label={translate("Archive plan reason")} placeholder={translate("Reason (required)")} maxLength={1000} value={archiveReason} onChange={e => setArchiveReason(e.target.value)} />
    </Modal>
  </>;
}
