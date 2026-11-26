import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';
import { Alert, App, Button, Form, Input, InputNumber, Modal, Space, Switch, Table, Tag, Typography, Upload } from 'antd';
import type { UploadFile } from 'antd';
import { api, body, errorMessage } from '@/services/academic';
import { downloadStudyFile, readStudyFile, type Assignment, type StudyFile, type Submission, type SubmissionVersion } from '@/services/study';

const uploadList = (files: StudyFile[]): UploadFile[] => files.map(file => ({
  uid: file.id, name: file.name, status: 'done', size: file.size, type: file.mime,
}));
const asBase64 = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(',')[1]);
  reader.onerror = () => reject(new Error('Unable to read file'));
  reader.readAsDataURL(file);
});

export default function SubmissionWork({ assignment, canSubmit, onClose }: { assignment: Assignment; canSubmit: boolean; onClose: () => void }) {
  const { t: translate } = useTranslation();
  const { message } = App.useApp();
  const [rows, setRows] = useState<Submission[]>([]);
  const [own, setOwn] = useState<Submission | null>(null);
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [preview, setPreview] = useState<string>();
  const [pendingSubmit, setPendingSubmit] = useState<{ revision: number; requestId: string } | null>(null);
  const [selected, setSelected] = useState<{ submission: Submission; version: SubmissionVersion } | null>(null);
  const [gradeForm] = Form.useForm();
  const requestId = useRef(crypto.randomUUID());
  const endpoint = `/api/v1/assignments/${assignment.id}`;
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    Promise.all([
      api<Submission[]>(endpoint + '/submissions', { signal: controller.signal }),
      canSubmit ? api<Submission | null>(endpoint + '/submission', { signal: controller.signal }) : Promise.resolve(null),
    ]).then(([rows, own]) => {
      if (controller.signal.aborted) return;
      setRows(rows); setOwn(own); setContent(own?.draft?.content ?? ''); setFiles(uploadList(own?.draft?.files ?? []));
      setPendingSubmit(null); requestId.current = crypto.randomUUID();
    }).catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [endpoint, canSubmit, revision]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const saveAnswer = async (submit: boolean) => {
    if (busy) return;
    setBusy(true); setError('');
    try {
      let pending = pendingSubmit;
      if (!pending) {
        if (files.reduce((total, file) => total + (file.size ?? 0), 0) > 8 * 1024 * 1024) throw new Error('Attachments must total at most 8 MB');
        const payload = await Promise.all(files.map(async file => file.originFileObj ?
          { name: file.name, mime: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
            base64: await asBase64(file.originFileObj) } : { id: file.uid }));
        const draft = await api<Submission>(endpoint + '/submission', { method: 'PUT',
          body: body({ revision: own?.revision ?? 0, content, files: payload }) });
        setOwn(draft); setFiles(uploadList(draft.draft?.files ?? []));
        pending = { revision: draft.revision, requestId: requestId.current };
      }
      if (submit) {
        setPendingSubmit(pending);
        const result = await api<Submission>(endpoint + '/submission/submit', { method: 'POST',
          body: body(pending) });
        requestId.current = crypto.randomUUID();
        setPendingSubmit(null);
        setOwn(result); setContent(''); setFiles([]); setRows(current => [...current.filter(row => row.id !== result.id), result]);
      }
      message.success(submit ? 'Assignment submitted' : 'Draft saved');
    } catch (error) { setError(errorMessage(error)); }
    finally { setBusy(false); }
  };
  const showFile = async (file: StudyFile) => {
    try {
      if (file.mime.startsWith('image/')) setPreview(URL.createObjectURL(await readStudyFile(file)));
      else await downloadStudyFile(file);
    } catch (error) { message.error(translate(errorMessage(error))); }
  };
  const canWrite = canSubmit && (!own?.versions.length || assignment.allowResubmit) &&
    (assignment.allowLate || Date.now() <= Date.parse(assignment.dueAt));
  const versions = rows.flatMap(submission => submission.versions.map(version => ({ submission, version })));
  return <>
    <Modal title={assignment.title} open width={950} onCancel={() => { if (!busy) onClose(); }} footer={<Button disabled={busy} onClick={onClose}>{translate("Close")}</Button>}>
      <Typography.Paragraph style={{ whiteSpace: 'pre-wrap' }}>{assignment.instructions}</Typography.Paragraph>
      <Typography.Paragraph type="secondary">{translate("Due") + " "}{new Date(assignment.dueAt).toLocaleString()} · Maximum score {assignment.maxScore}</Typography.Paragraph>
      {error && <Alert type="error" message={translate(error)} action={<Button disabled={busy} onClick={() => setRevision(value => value + 1)}>{translate("Reload saved work")}</Button>} />}
      {canWrite && <Space direction="vertical" style={{ width: '100%', marginBottom: 20 }}>
        <Input.TextArea aria-label={translate("Your answer")} rows={5} maxLength={20000} value={content} disabled={loading || busy || !!pendingSubmit}
          onChange={event => setContent(event.target.value)} />
        <Upload multiple accept=".jpg,.jpeg,.png,.pdf" listType="picture" maxCount={5} fileList={files} disabled={loading || busy || !!pendingSubmit}
          beforeUpload={file => {
            if (file.size > 2 * 1024 * 1024) { message.error(translate("Each file must be at most 2 MB")); return Upload.LIST_IGNORE; }
            return false;
          }} onChange={({ fileList }) => setFiles(fileList)}
          itemRender={(node, file, fileList) => <div>{node}<Space>
            <Button size="small" disabled={busy || !!pendingSubmit || fileList[0].uid === file.uid} onClick={() => setFiles(current => {
              const next = [...current], index = next.findIndex(row => row.uid === file.uid);
              [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next;
            })}>{translate("Move up")}</Button>
            <Button size="small" disabled={busy || !!pendingSubmit || fileList[fileList.length - 1]?.uid === file.uid} onClick={() => setFiles(current => {
              const next = [...current], index = next.findIndex(row => row.uid === file.uid);
              [next[index], next[index + 1]] = [next[index + 1], next[index]]; return next;
            })}>{translate("Move down")}</Button>
          </Space></div>}
          onPreview={file => {
            if (file.originFileObj?.type.startsWith('image/')) setPreview(URL.createObjectURL(file.originFileObj));
            else if (!file.originFileObj) void showFile({ id: file.uid, name: file.name, mime: file.type || '', size: file.size || 0 });
          }}>
          <Button>{translate("Choose photos or PDF")}</Button>
        </Upload>
        <label>
          <span>{translate("Take a photo on your phone")}</span>
          <input aria-label={translate("Take an assignment photo")} type="file" accept="image/jpeg,image/png" capture="environment"
            disabled={loading || busy || !!pendingSubmit || files.length >= 5} onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (!file) return;
              if (file.size > 2 * 1024 * 1024) { message.error(translate("Each file must be at most 2 MB")); return; }
              const uid = crypto.randomUUID();
              const upload = Object.assign(file, { uid, lastModifiedDate: new Date(file.lastModified) });
              setFiles(current => [...current, { uid, name: file.name, size: file.size, type: file.type, originFileObj: upload }].slice(0, 5));
            }} />
        </label>
        <Typography.Text type="secondary">{translate("Up to five JPG, PNG or PDF files, 2 MB per file and 8 MB in total. The displayed order is saved with your work.")}</Typography.Text>
        <Space><Button disabled={loading || busy || !!pendingSubmit} onClick={() => void saveAnswer(false)}>{translate("Save draft")}</Button>
          <Button type="primary" loading={busy} disabled={loading || (!content.trim() && !files.length)} onClick={() => void saveAnswer(true)}>
            {pendingSubmit ? 'Retry submission' : 'Submit assignment'}</Button></Space>
      </Space>}
      <Table rowKey={row => row.version.id} loading={loading} dataSource={versions} scroll={{ x: 'max-content' }} columns={[
        { title: translate("Student"), render: (_, row) => row.submission.studentName },
        { title: translate("Submitted"), render: (_, row) => new Date(row.version.submittedAt).toLocaleString() },
        { title: translate("Timing"), render: (_, row) => <Tag color={row.version.late ? 'orange' : 'green'}>{row.version.late ? translate("Late") : 'On time'}</Tag> },
        { title: translate("Score"), render: (_, row) => row.version.grade ? `${row.version.grade.score} / ${assignment.maxScore}${row.version.grade.publishedAt ? '' : ' (draft)'}` : 'Awaiting result' },
        { title: translate("Actions"), render: (_, row) => <Button onClick={() => {
          gradeForm.resetFields(); gradeForm.setFieldsValue({ score: row.version.grade?.score, feedback: row.version.grade?.feedback ?? '',
            publish: !!row.version.grade?.publishedAt });
          setSelected(row);
        }}>{translate("View work")}</Button> },
      ]} />
    </Modal>
    <Modal title={selected ? `${selected.submission.studentName} · Submitted work` : 'Submitted work'} open={!!selected}
      width={760} onCancel={() => { if (!busy) setSelected(null); }} footer={<Space>
        <Button disabled={busy} onClick={() => setSelected(null)}>{translate("Close")}</Button>
        {selected?.submission.canGrade && <Button type="primary" loading={busy} onClick={() => gradeForm.submit()}>{translate("Save grade")}</Button>}
      </Space>}>
      <Typography.Paragraph style={{ whiteSpace: 'pre-wrap' }}>{selected?.version.content}</Typography.Paragraph>
      <Space wrap>{selected?.version.files.map(file => <Button key={file.id} onClick={() => void showFile(file)}>{file.name}</Button>)}</Space>
      {selected?.submission.canGrade ? <Form form={gradeForm} layout="vertical" onFinish={async values => {
        if (!selected || busy) return;
        setBusy(true);
        try {
          const updated = await api<Submission>(`/api/v1/submissions/${selected.submission.id}/grade`, {
            method: 'POST', body: body({ ...values, versionId: selected.version.id, gradeRevision: selected.version.gradeRevision }),
          });
          setRows(current => current.map(row => row.id === updated.id ? updated : row));
          setSelected(null); message.success(translate("Grade saved"));
        } catch (error) { message.error(translate(errorMessage(error))); }
        finally { setBusy(false); }
      }}>
        <Form.Item name="score" label={`Score (maximum ${assignment.maxScore})`} rules={[{ required: true }]}><InputNumber min={0} max={assignment.maxScore} /></Form.Item>
        <Form.Item name="feedback" label={translate("Feedback")}><Input.TextArea maxLength={4000} /></Form.Item>
        <Form.Item name="publish" label={translate("Publish result to student and parents")} valuePropName="checked"><Switch /></Form.Item>
      </Form> : selected?.version.grade && <Typography.Paragraph style={{ whiteSpace: 'pre-wrap', marginTop: 16 }}>{translate("Score")}{selected.version.grade.score} / {assignment.maxScore}<br />{selected.version.grade.feedback}
      </Typography.Paragraph>}
    </Modal>
    <Modal title={translate("Photo preview")} open={!!preview} footer={null} onCancel={() => setPreview(undefined)}>
      {preview && <img src={preview} alt="Assignment page" style={{ maxWidth: '100%' }} />}
    </Modal>
  </>;
}
