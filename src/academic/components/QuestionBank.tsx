import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Alert, Button, Form, Input, Modal, Select, Space, Switch, Table, Tag, Typography } from 'antd';
import { api, body, errorMessage } from '@/services/academic';
import type { BankQuestion } from '@/services/study';
import QuestionFields from './QuestionFields';

export default function QuestionBank({ classId, onSelect }: { classId?: string; onSelect?: (row: BankQuestion) => void }) {
  const { t: translate } = useTranslation();
  const [rows, setRows] = useState<BankQuestion[]>([]);
  const [subjects, setSubjects] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, refresh] = useState(0);
  const [search, setSearch] = useState('');
  const [subjectId, setSubjectId] = useState<string>();
  const [difficulty, setDifficulty] = useState<string>();
  const [level, setLevel] = useState('');
  const [topic, setTopic] = useState('');
  const [archived, setArchived] = useState(false);
  const [editing, setEditing] = useState<BankQuestion | 'new' | null>(null);
  const [archiving, setArchiving] = useState<BankQuestion | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [editorError, setEditorError] = useState('');
  const [form] = Form.useForm();
  const questions = Form.useWatch('questions', form) as { options?: string[] }[] | undefined;
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    const query = classId ? '?classId=' + encodeURIComponent(classId) : '';
    Promise.all([
      api<BankQuestion[]>('/api/v1/question-bank' + query + (query ? '&' : '?') + 'includeArchived=true', { signal: controller.signal }),
      api<typeof subjects>('/api/v1/question-bank/options' + query, { signal: controller.signal }),
    ]).then(([data, options]) => { if (!controller.signal.aborted) { setRows(data); setSubjects(options); } })
      .catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [classId, revision]);
  const openEditor = (row: BankQuestion | 'new') => {
    setEditing(row); setEditorError(''); form.resetFields();
    form.setFieldsValue(row === 'new'
      ? { difficulty: 'medium', questions: [{ prompt: '', options: ['', ''], multiple: false, correctIndexes: [], points: 1 }] }
      : { ...row, questions: [row] });
  };
  const filtered = rows.filter(row => (row.active || (!onSelect && archived)) &&
    (!subjectId || row.subjectId === subjectId) && (!difficulty || row.difficulty === difficulty) &&
    row.level.toLowerCase().includes(level.toLowerCase()) && row.topic.toLowerCase().includes(topic.toLowerCase()) &&
    row.prompt.toLowerCase().includes(search.toLowerCase()));
  return <>
    <Typography.Paragraph type="secondary">Questions are shared with teachers assigned to this subject. Saved quizzes keep their own copy.</Typography.Paragraph>
    <Space wrap style={{ marginBottom: 16 }}>
      <Input placeholder="Search question" aria-label="Search question" value={search} onChange={e => setSearch(e.target.value)} />
      <Select aria-label="Filter subject" allowClear placeholder="Subject" style={{ minWidth: 150 }} value={subjectId} onChange={setSubjectId}
        options={subjects.map(row => ({ value: row.id, label: row.name }))} />
      <Input placeholder="Level" aria-label="Filter level" value={level} onChange={e => setLevel(e.target.value)} />
      <Input placeholder={translate("Topic")} aria-label="Filter topic" value={topic} onChange={e => setTopic(e.target.value)} />
      <Select aria-label="Filter difficulty" allowClear placeholder="Difficulty" style={{ minWidth: 120 }} value={difficulty} onChange={setDifficulty}
        options={['easy', 'medium', 'hard'].map(value => ({ value, label: value }))} />
      {!onSelect && <><Space>Include archived<Switch checked={archived} onChange={setArchived} /></Space>
        <Button type="primary" disabled={loading || !!error || !subjects.length} onClick={() => openEditor('new')}>Create question</Button></>}
      <Button loading={loading} onClick={() => refresh(value => value + 1)}>{translate("Refresh")}</Button>
    </Space>
    {error && <Alert type="error" showIcon message={error} />}
    <Table<BankQuestion> rowKey="id" loading={loading} dataSource={filtered} scroll={{ x: 'max-content' }}
      expandable={{ expandedRowRender: row => <ol>{row.options.map((text, index) => <li key={index}>
        {text} {row.correctIndexes.includes(index) && <Tag color="green">Correct</Tag>}
      </li>)}</ol> }} columns={[
        { title: 'Question', dataIndex: 'prompt', width: 300 },
        { title: 'Subject', dataIndex: 'subjectName' }, { title: 'Level', dataIndex: 'level' },
        { title: translate("Topic"), dataIndex: 'topic' }, { title: 'Difficulty', dataIndex: 'difficulty' },
        { title: 'Details', render: (_, row) => <>{row.multiple ? 'Multiple answers' : 'Single answer'} · {row.points} pt · v{row.revision}<br /><Tag>{row.active ? 'Active' : 'Archived'}</Tag></> },
        { title: translate("Actions"), render: (_, row) => onSelect ? <Button disabled={!row.active || loading || !!error} onClick={() => onSelect(row)}>Use question</Button> :
          row.canEdit && row.active && <Space><Button onClick={() => openEditor(row)}>{translate("Edit")}</Button>
            <Button danger onClick={() => { setArchiving(row); setReason(''); setEditorError(''); }}>Archive</Button></Space> },
      ]} />
    <Modal open={!!editing} title={editing === 'new' ? 'Create bank question' : 'Edit bank question'} width={720}
      confirmLoading={busy} onCancel={() => { if (!busy) setEditing(null); }} onOk={() => form.submit()} destroyOnClose>
      {editorError && <Alert type="error" message={editorError} />}
      <Form name="question-bank-editor" form={form} layout="vertical" disabled={busy} onFinish={async values => {
        setBusy(true); setEditorError('');
        try {
          const existing = editing && editing !== 'new' ? editing : null;
          await api('/api/v1/question-bank' + (existing ? '/' + existing.id : ''), {
            method: existing ? 'PUT' : 'POST', body: body({ ...values.questions[0], subjectId: values.subjectId,
              level: values.level, topic: values.topic, difficulty: values.difficulty, revision: existing?.revision }),
          });
          setEditing(null); refresh(value => value + 1);
        } catch (error) { setEditorError(errorMessage(error)); }
        finally { setBusy(false); }
      }}>
        <Form.Item name="subjectId" label="Subject" rules={[{ required: true }]}><Select disabled={editing !== 'new'}
          options={subjects.map(row => ({ value: row.id, label: row.name }))} /></Form.Item>
        <Form.Item name="level" label="Level" rules={[{ required: true, whitespace: true }]}><Input maxLength={120} /></Form.Item>
        <Form.Item name="topic" label={translate("Topic")} rules={[{ required: true, whitespace: true }]}><Input maxLength={120} /></Form.Item>
        <Form.Item name="difficulty" label="Difficulty" rules={[{ required: true }]}><Select options={['easy', 'medium', 'hard'].map(value => ({ value, label: value }))} /></Form.Item>
        <Form.List name="questions">{fields => <>{fields.map(field => <QuestionFields key={field.key} name={field.name} form={form} options={questions?.[field.name]?.options ?? []} />)}</>}</Form.List>
      </Form>
    </Modal>
    <Modal open={!!archiving} title="Archive bank question" confirmLoading={busy}
      onCancel={() => { if (!busy) setArchiving(null); }} onOk={async () => {
        if (!archiving) return;
        setBusy(true); setEditorError('');
        try {
          await api('/api/v1/question-bank/' + archiving.id + '/archive', { method: 'POST', body: body({ revision: archiving.revision, reason }) });
          setArchiving(null); refresh(value => value + 1);
        } catch (error) { setEditorError(errorMessage(error)); }
        finally { setBusy(false); }
      }}>
      <Typography.Paragraph>Existing quizzes and attempts remain unchanged. This question will no longer be offered for selection.</Typography.Paragraph>
      {editorError && <Alert type="error" message={editorError} />}
      <Input.TextArea aria-label="Archive reason" placeholder="Reason (required)" maxLength={1000} value={reason} onChange={e => setReason(e.target.value)} disabled={busy} />
    </Modal>
  </>;
}
