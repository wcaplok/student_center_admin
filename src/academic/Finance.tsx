import { useTranslation } from 'react-i18next';
import Billing from './components/Billing';
import { useEffect, useRef, useState } from 'react';
import { Alert, App, Button, Card, Form, Input, InputNumber, Modal, Select, Space, Statistic, Table, Tag, Typography } from 'antd';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/store';
import { api, body, errorMessage } from '@/services/academic';

interface Charge {
  id: string; classId: string; studentId: string; studentName: string; className: string; description: string;
  dueDate: string; revision: number; total: number; paid: number; balance: number; refunded: number; status: string; overdue: boolean; canManage: boolean;
}
interface Payment { id: string; amount: number; method: string; reference: string; recordedAt: string; refunds: { id: string; amount: number; reason: string }[] }
interface Detail extends Charge { billing?: { planName: string; periodStart: string; periodEnd: string; mode: string; rate: number; units: number; baseAmount: number; discount: number; discountReason: string }; payments: Payment[]; adjustments: { id: string; delta: number; reason: string; recordedAt: string }[] }
const money = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
type Action = 'payment' | 'refund' | 'adjust' | 'edit' | 'void';

export default observer(function Finance() {
  const { t: translate } = useTranslation();
  const { UserStore } = useStore();
  const { message } = App.useApp();
  const staff = UserStore.hasAnyRole(['admin', 'manager']);
  const [charges, setCharges] = useState<Charge[]>([]);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [creating, setCreating] = useState(false);
  const [billing, setBilling] = useState(false);
  const [action, setAction] = useState<{ type: Action; paymentId?: string; maximum?: number } | null>(null);
  const [classes, setClasses] = useState<{ id: string; name: string; active: boolean }[]>([]);
  const [students, setStudents] = useState<{ id: string; name: string }[]>([]);
  const [enrollments, setEnrollments] = useState<{ studentId: string; classId: string; active: boolean }[]>([]);
  const [form] = Form.useForm();
  const [transactionForm] = Form.useForm();
  const classId = Form.useWatch('classId', form);
  const requestId = useRef(crypto.randomUUID());
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    Promise.all([
      api<Charge[]>('/api/v1/charges', { signal: controller.signal }),
      staff ? api<typeof classes>('/api/v1/classes', { signal: controller.signal }) : Promise.resolve([]),
      staff ? api<{ students: typeof students }>('/api/center-options', { signal: controller.signal }) : Promise.resolve({ students: [] }),
      staff ? api<typeof enrollments>('/api/v1/enrollments', { signal: controller.signal }) : Promise.resolve([]),
    ]).then(([charges, classes, options, enrollments]) => {
      if (controller.signal.aborted) return;
      setCharges(charges); setClasses(classes); setStudents(options.students); setEnrollments(enrollments);
    }).catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [staff, revision]);
  const openDetail = async (id: string) => {
    setBusy(true);
    try { setDetail(await api<Detail>('/api/v1/charges/' + id)); }
    catch (error) { message.error(translate(errorMessage(error))); }
    finally { setBusy(false); }
  };
  const openAction = (type: Action, payment?: Payment) => {
    if (!detail) return;
    transactionForm.resetFields();
    requestId.current = crypto.randomUUID();
    const maximum = payment ? payment.amount - payment.refunds.reduce((sum, row) => sum + row.amount, 0) : detail.balance;
    transactionForm.setFieldsValue({ amount: maximum, method: 'cash', reference: '', description: detail.description, dueDate: detail.dueDate });
    setAction({ type, paymentId: payment?.id, maximum });
  };
  const active = charges.filter(row => row.status !== 'void');
  return <div className="academic-page">
    <div className="academic-heading"><div><Typography.Title level={2}>{translate("Tuition & payments")}</Typography.Title>
      <Typography.Text type="secondary">{translate("Track charges, confirmed payments and refunds in VND.")}</Typography.Text></div>
      <Space><Button loading={loading} onClick={() => setRevision(value => value + 1)}>{translate("Refresh")}</Button>
        {staff && <Button disabled={loading || !!error} onClick={() => setBilling(true)}>{translate("Billing plans & generation")}</Button>}
        {staff && <Button type="primary" disabled={loading || !!error} onClick={() => { form.resetFields(); setCreating(true); }}>{translate("Create charge")}</Button>}</Space>
    </div>
    {error ? <Alert type="error" message={translate(error)} /> : <>
      <Space wrap size="large" style={{ marginBottom: 24 }}>
        <Statistic title={translate("Total charges")} value={active.reduce((sum, row) => sum + row.total, 0)} formatter={value => money(Number(value))} />
        <Statistic title={translate("Net payments")} value={active.reduce((sum, row) => sum + row.paid, 0)} formatter={value => money(Number(value))} />
        <Statistic title={translate("Outstanding")} value={active.reduce((sum, row) => sum + row.balance, 0)} formatter={value => money(Number(value))} />
      </Space>
      <Card><Table<Charge> rowKey="id" loading={loading} dataSource={charges} scroll={{ x: 'max-content' }} columns={[
        { title: translate("Student"), dataIndex: 'studentName' }, { title: translate("Class"), dataIndex: 'className' },
        { title: translate("Description"), dataIndex: 'description' }, { title: translate("Due"), dataIndex: 'dueDate' },
        { title: translate("Total"), render: (_, row) => money(row.total) }, { title: translate("Paid"), render: (_, row) => money(row.paid) },
        { title: translate("Outstanding"), render: (_, row) => money(row.balance) },
        { title: translate("Status"), render: (_, row) => <><Tag>{translate(`status.${row.status}`, { defaultValue: row.status })}</Tag>{row.overdue && <Tag color="red">{translate("Overdue")}</Tag>}</> },
        { title: translate("Actions"), render: (_, row) => <Button disabled={busy} onClick={() => void openDetail(row.id)}>{translate("View history")}</Button> },
      ]} /></Card>
    </>}
    {billing && staff && <Modal open title={translate("Billing plans & generation")} width={1200} footer={null} onCancel={() => setBilling(false)}>
      <Billing classes={classes} onGenerated={() => setRevision(value => value + 1)} />
    </Modal>}
    <Modal title={translate("Create tuition charge")} open={creating} confirmLoading={busy} onCancel={() => { if (!busy) setCreating(false); }}
      onOk={() => form.submit()}>
      <Form form={form} layout="vertical" onFinish={async values => {
        if (busy) return;
        setBusy(true);
        try {
          const created = await api<Detail>('/api/v1/charges', { method: 'POST', body: body(values) });
          setCreating(false); setCharges(current => [...current, created]); setDetail(created); message.success(translate("Charge created"));
        } catch (error) { message.error(translate(errorMessage(error))); }
        finally { setBusy(false); }
      }}>
        <Form.Item name="classId" label={translate("Class")} rules={[{ required: true }]}><Select onChange={() => form.setFieldValue('studentId', undefined)}
          options={classes.filter(row => row.active).map(row => ({ value: row.id, label: row.name }))} /></Form.Item>
        <Form.Item name="studentId" label={translate("Student")} rules={[{ required: true }]}><Select disabled={!classId} options={students
          .filter(student => enrollments.some(row => row.active && row.studentId === student.id && row.classId === classId))
          .map(row => ({ value: row.id, label: row.name }))} /></Form.Item>
        <Form.Item name="description" label={translate("Description")} rules={[{ required: true, whitespace: true }]}><Input maxLength={300} /></Form.Item>
        <Form.Item name="amount" label={translate("Amount (VND)")} rules={[{ required: true }]}><InputNumber min={1} max={1000000000} precision={0} style={{ width: '100%' }} /></Form.Item>
        <Form.Item name="dueDate" label={translate("Due date")} rules={[{ required: true }]}><Input type="date" /></Form.Item>
      </Form>
    </Modal>
    <Modal title={detail ? `${detail.studentName} · ${detail.description}` : 'Charge history'} open={!!detail} width={950}
      onCancel={() => { if (!busy) setDetail(null); }} footer={<Space wrap><Button disabled={busy} onClick={() => setDetail(null)}>{translate("Close")}</Button>
        {detail?.canManage && detail.status !== 'void' && <>
          <Button disabled={busy} onClick={() => openAction('edit')}>{translate("Edit details")}</Button>
          <Button disabled={busy} onClick={() => openAction('adjust')}>{translate("Adjust total")}</Button>
          <Button disabled={busy || detail.paid !== 0} danger onClick={() => openAction('void')}>{translate("Void charge")}</Button>
          <Button type="primary" disabled={busy || detail.balance <= 0} onClick={() => openAction('payment')}>{translate("Record confirmed payment")}</Button>
        </>}
      </Space>}>
      {detail && <>
        <Typography.Paragraph>{detail.className} · Due {detail.dueDate} · Total {money(detail.total)} · Net paid {money(detail.paid)} · Outstanding {money(detail.balance)}</Typography.Paragraph>
        {detail.billing && <Alert type="info" style={{ marginBottom: 16 }} message={detail.billing.planName + ' · ' + detail.billing.periodStart + ' – ' + detail.billing.periodEnd}
          description={<>{detail.billing.mode === 'fixed_period' ? 'Fixed period' : 'Per scheduled session'} · {detail.billing.units} unit(s) × {money(detail.billing.rate)}
            <br />{translate("Base") + " "}{money(detail.billing.baseAmount)} · Discount {money(detail.billing.discount)} {detail.billing.discountReason}</>} />}
        <Typography.Title level={5}>{translate("Payments and refunds")}</Typography.Title>
        <Table<Payment> rowKey="id" dataSource={detail.payments} pagination={false} scroll={{ x: 'max-content' }} columns={[
          { title: translate("Recorded"), render: (_, row) => new Date(row.recordedAt).toLocaleString() }, { title: translate("Method"), dataIndex: 'method', render: (value: string) => translate(`choices.${value}`, { defaultValue: value }) },
          { title: translate("Reference"), dataIndex: 'reference' }, { title: translate("Amount"), render: (_, row) => money(row.amount) },
          { title: translate("Refunds"), render: (_, row) => row.refunds.map(refund => <div key={refund.id}>{money(refund.amount)} · {refund.reason}</div>) },
          { title: translate("Actions"), render: (_, row) => detail.canManage && detail.status !== 'void' &&
            row.refunds.reduce((sum, refund) => sum + refund.amount, 0) < row.amount &&
            <Button disabled={busy} onClick={() => openAction('refund', row)}>{translate("Record refund")}</Button> },
        ]} />
        <Typography.Title level={5}>{translate("Adjustments")}</Typography.Title>
        <Table rowKey="id" dataSource={detail.adjustments} pagination={false} columns={[
          { title: translate("Recorded"), render: (_, row) => new Date(row.recordedAt).toLocaleString() },
          { title: translate("Change"), render: (_, row) => money(row.delta) }, { title: translate("Reason"), dataIndex: 'reason' },
        ]} />
      </>}
    </Modal>
    <Modal title={action ? ({ payment: 'Record confirmed payment', refund: 'Record refund', adjust: 'Adjust charge total', edit: 'Edit charge details', void: 'Void charge' }[action.type]) : ''}
      open={!!action} confirmLoading={busy} onCancel={() => { if (!busy) setAction(null); }} onOk={() => transactionForm.submit()}>
      <Form form={transactionForm} layout="vertical" onFinish={async values => {
        if (!detail || !action || busy) return;
        setBusy(true);
        try {
          const path = action.type === 'payment' ? '/payments' : action.type === 'refund' ? `/payments/${action.paymentId}/refunds` :
            `/charges/${detail.id}${action.type === 'edit' ? '' : action.type === 'adjust' ? '/adjustments' : '/void'}`;
          const updated = await api<Detail>('/api/v1' + path, { method: action.type === 'edit' ? 'PUT' : 'POST',
            body: body({ ...values, chargeId: detail.id, revision: detail.revision, requestId: requestId.current }) });
          setDetail(updated); setCharges(current => current.map(row => row.id === updated.id ? updated : row));
          setAction(null); message.success(translate("Recorded"));
        } catch (error) { message.error(translate(errorMessage(error))); }
        finally { setBusy(false); }
      }}>
        {(action?.type === 'payment' || action?.type === 'refund') &&
          <Form.Item name="amount" label={translate("Amount (VND)")} rules={[{ required: true }]}><InputNumber min={1} max={action.maximum} precision={0} style={{ width: '100%' }} /></Form.Item>}
        {action?.type === 'payment' && <>
          <Form.Item name="method" label={translate("Method")} rules={[{ required: true }]}><Select options={[
            { value: 'cash', label: translate("Cash") }, { value: 'bank_transfer', label: translate("Verified bank transfer") },
          ]} /></Form.Item>
          <Form.Item name="reference" label={translate("Receipt or transfer reference")}><Input maxLength={200} /></Form.Item>
        </>}
        {action?.type === 'adjust' && <Form.Item name="delta" label={translate("Change in VND (negative for a reduction)")} rules={[{ required: true }]}>
          <InputNumber min={-1000000000} max={1000000000} precision={0} style={{ width: '100%' }} /></Form.Item>}
        {action?.type === 'edit' ? <>
          <Form.Item name="description" label={translate("Description")} rules={[{ required: true, whitespace: true }]}><Input maxLength={300} /></Form.Item>
          <Form.Item name="dueDate" label={translate("Due date")} rules={[{ required: true }]}><Input type="date" /></Form.Item>
        </> : action?.type !== 'payment' && <Form.Item name="reason" label={translate("Reason")} rules={[{ required: true, whitespace: true }]}><Input.TextArea maxLength={1000} /></Form.Item>}
      </Form>
    </Modal>
  </div>;
});
