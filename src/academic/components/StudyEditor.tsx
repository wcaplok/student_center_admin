import { useTranslation } from 'react-i18next';
import QuestionFields from './QuestionFields';
import QuestionBank from './QuestionBank';
import { useEffect, useState } from 'react';
import { Alert, Button, Form, Input, InputNumber, Modal, Select, Space, Switch } from 'antd';
import { api, body, errorMessage } from '@/services/academic';
import { dateInput, type Assignment, type Quiz, type QuizQuestion } from '@/services/study';

export default function StudyEditor({ kind, existing, classes, onSaved, onClose }: {
  kind: 'assignments' | 'quizzes'; existing: Assignment | Quiz | null;
  classes: { id: string; name: string; active: boolean }[]; onSaved: () => void; onClose: () => void;
}) {
  const { t: translate } = useTranslation();
  const [form] = Form.useForm();
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bankOpen, setBankOpen] = useState(false);
  const classId = Form.useWatch('classId', form) as string | undefined;
  const watchedQuestions = Form.useWatch('questions', form) as { prompt?: string; options?: string[]; bankQuestionId?: string; bankRevision?: number }[] | undefined;
  useEffect(() => {
    const controller = new AbortController();
    form.resetFields(); setError('');
    const initial = { maxScore: 10, allowLate: false, allowResubmit: true,
      durationMinutes: 30, maxAttempts: 1, resultRelease: 'after_close', questions: [{ prompt: '', options: ['', '', '', ''], correctIndexes: [], multiple: false, points: 1 }] };
    if (!existing) { form.setFieldsValue(initial); return; }
    if (kind === 'assignments') {
      const assignment = existing as Assignment;
      form.setFieldsValue({ ...assignment, dueAt: dateInput(assignment.dueAt) });
      return;
    }
    setLoading(true);
    api<Quiz & { questions: QuizQuestion[] }>(`/api/v1/quizzes/${existing.id}`, { signal: controller.signal }).then(quiz => {
      if (controller.signal.aborted) return;
      form.setFieldsValue({ ...quiz, opensAt: dateInput(quiz.opensAt), closesAt: dateInput(quiz.closesAt),
        questions: quiz.questions.map(question => ({ ...question, options: question.options.map(option => option.text),
          correctIndexes: question.options.flatMap((option, index) => question.correctOptionIds?.includes(option.id) ? [index] : []) })) });
    }).catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [existing, kind, form]);
  return <><Modal title={`${existing ? 'Edit' : 'Create'} ${kind === 'assignments' ? 'assignment' : 'quiz'} draft`}
    open width={780} confirmLoading={busy} okButtonProps={{ disabled: loading }} onOk={() => form.submit()}
    onCancel={() => { if (!busy) onClose(); }}>
    {error && <Alert type="error" message={translate(error)} />}
    <Form form={form} layout="vertical" disabled={loading || busy} onFinish={async values => {
      setBusy(true); setError('');
      try {
        const input = { ...values, revision: existing?.revision };
        if (kind === 'assignments') input.dueAt = new Date(values.dueAt).toISOString();
        else { input.opensAt = new Date(values.opensAt).toISOString(); input.closesAt = new Date(values.closesAt).toISOString(); }
        await api(`/api/v1/${kind}${existing ? '/' + existing.id : ''}`, { method: existing ? 'PUT' : 'POST', body: body(input) });
        onSaved();
      } catch (error) { setError(errorMessage(error)); }
      finally { setBusy(false); }
    }}>
      <Form.Item name="classId" label={translate("Class")} rules={[{ required: true }]}><Select disabled={!!existing || loading || busy}
        options={classes.filter(row => row.active).map(row => ({ value: row.id, label: row.name }))} /></Form.Item>
      <Form.Item name="title" label={translate("Title")} rules={[{ required: true, whitespace: true }]}><Input maxLength={200} /></Form.Item>
      {kind === 'assignments' ? <>
        <Form.Item name="instructions" label={translate("Instructions")} rules={[{ required: true, whitespace: true }]}><Input.TextArea rows={4} maxLength={10000} /></Form.Item>
        <Form.Item name="dueAt" label={translate("Deadline")} rules={[{ required: true }]}><Input type="datetime-local" /></Form.Item>
        <Form.Item name="maxScore" label={translate("Maximum score")} rules={[{ required: true }]}><InputNumber min={1} max={1000} /></Form.Item>
        <Form.Item name="allowLate" label={translate("Accept late work")} valuePropName="checked"><Switch /></Form.Item>
        <Form.Item name="allowResubmit" label={translate("Allow resubmission")} valuePropName="checked"><Switch /></Form.Item>
      </> : <>
        <Form.Item name="opensAt" label={translate("Opens")} rules={[{ required: true }]}><Input type="datetime-local" /></Form.Item>
        <Form.Item name="closesAt" label={translate("Closes")} rules={[{ required: true }]}><Input type="datetime-local" /></Form.Item>
        <Space align="start">
          <Form.Item name="durationMinutes" label={translate("Duration (minutes)")} rules={[{ required: true }]}><InputNumber min={1} max={240} precision={0} /></Form.Item>
          <Form.Item name="maxAttempts" label={translate("Maximum attempts")} rules={[{ required: true }]}><InputNumber min={1} max={5} precision={0} /></Form.Item>
        </Space>
        <Form.Item name="resultRelease" label={translate("Release results")} rules={[{ required: true }]}><Select options={[
          { value: 'after_close', label: translate("After the quiz closes") }, { value: 'immediate', label: translate("After submission") },
        ]} /></Form.Item>
        <Button style={{ marginBottom: 16 }} disabled={!classId || loading || busy || (watchedQuestions?.length ?? 0) >= 50}
          onClick={() => setBankOpen(true)}>{translate("Choose from question bank")}</Button>
        <Form.List name="questions" rules={[{ validator: async (_, value) => { if (!value?.length) throw new Error('Add at least one question'); } }]}>
          {(fields, { add, remove }, { errors }) => <>
            {fields.map((field, questionIndex) => <div key={field.key} style={{ border: '1px solid var(--ant-color-border, #ddd)', borderRadius: 8, padding: 16, marginBottom: 16 }}>
              <Space style={{ width: '100%', justifyContent: 'space-between' }}><strong>{translate("Question") + " "}{questionIndex + 1}</strong>
                <Button danger onClick={() => remove(field.name)}>{translate("Remove question")}</Button></Space>
              {watchedQuestions?.[field.name]?.bankQuestionId ? <>
                <Form.Item name={[field.name, 'bankQuestionId']} hidden><Input /></Form.Item>
                <Form.Item name={[field.name, 'bankRevision']} hidden><InputNumber /></Form.Item>
                <Alert type="info" message={watchedQuestions[field.name].prompt} description={translate("Selected from the bank. Saving checks this version and copies it into this quiz.")} />
                <Button onClick={() => {
                  const value = form.getFieldValue(['questions', field.name]);
                  form.setFieldValue(['questions', field.name], { ...value, bankQuestionId: undefined, bankRevision: undefined });
                }}>{translate("Edit as custom question")}</Button>
              </> : <QuestionFields name={field.name} form={form} options={watchedQuestions?.[field.name]?.options ?? []} />}

            </div>)}
            <Button disabled={fields.length >= 50} onClick={() => add({ prompt: '', options: ['', '', '', ''], correctIndexes: [], multiple: false, points: 1 })}>{translate("Add question")}</Button>
            <Form.ErrorList errors={errors} />
          </>}
        </Form.List>
      </>}
    </Form>
  </Modal>
    {bankOpen && classId && <Modal title={translate("Choose a bank question")} open width={1100} footer={null} onCancel={() => setBankOpen(false)}>
      <QuestionBank classId={classId} onSelect={row => {
        const current = form.getFieldValue('questions') ?? [];
        if (current.length >= 50) return;
        const empty = current.length === 1 && !current[0].prompt && !current[0].options?.some((value: string) => value?.trim());
        const question = { ...row, bankQuestionId: row.id, bankRevision: row.revision };
        form.setFieldValue('questions', [...(empty ? [] : current), question]);
        setBankOpen(false);
      }} />
    </Modal>}
  </>;
}
