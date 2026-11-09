import { useEffect, useState } from 'react';
import { Alert, Button, Form, Input, InputNumber, Modal, Select, Space, Switch } from 'antd';
import { api, body, errorMessage } from '@/services/academic';
import { dateInput, type Assignment, type Quiz, type QuizQuestion } from '@/services/study';

export default function StudyEditor({ kind, existing, classes, onSaved, onClose }: {
  kind: 'assignments' | 'quizzes'; existing: Assignment | Quiz | null;
  classes: { id: string; name: string; active: boolean }[]; onSaved: () => void; onClose: () => void;
}) {
  const [form] = Form.useForm();
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const watchedQuestions = Form.useWatch('questions', form) as { options?: string[] }[] | undefined;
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
  return <Modal title={`${existing ? 'Edit' : 'Create'} ${kind === 'assignments' ? 'assignment' : 'quiz'} draft`}
    open width={780} confirmLoading={busy} okButtonProps={{ disabled: loading }} onOk={() => form.submit()}
    onCancel={() => { if (!busy) onClose(); }}>
    {error && <Alert type="error" message={error} />}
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
      <Form.Item name="classId" label="Class" rules={[{ required: true }]}><Select disabled={!!existing || loading || busy}
        options={classes.filter(row => row.active).map(row => ({ value: row.id, label: row.name }))} /></Form.Item>
      <Form.Item name="title" label="Title" rules={[{ required: true, whitespace: true }]}><Input maxLength={200} /></Form.Item>
      {kind === 'assignments' ? <>
        <Form.Item name="instructions" label="Instructions" rules={[{ required: true, whitespace: true }]}><Input.TextArea rows={4} maxLength={10000} /></Form.Item>
        <Form.Item name="dueAt" label="Deadline" rules={[{ required: true }]}><Input type="datetime-local" /></Form.Item>
        <Form.Item name="maxScore" label="Maximum score" rules={[{ required: true }]}><InputNumber min={1} max={1000} /></Form.Item>
        <Form.Item name="allowLate" label="Accept late work" valuePropName="checked"><Switch /></Form.Item>
        <Form.Item name="allowResubmit" label="Allow resubmission" valuePropName="checked"><Switch /></Form.Item>
      </> : <>
        <Form.Item name="opensAt" label="Opens" rules={[{ required: true }]}><Input type="datetime-local" /></Form.Item>
        <Form.Item name="closesAt" label="Closes" rules={[{ required: true }]}><Input type="datetime-local" /></Form.Item>
        <Space align="start">
          <Form.Item name="durationMinutes" label="Duration (minutes)" rules={[{ required: true }]}><InputNumber min={1} max={240} precision={0} /></Form.Item>
          <Form.Item name="maxAttempts" label="Maximum attempts" rules={[{ required: true }]}><InputNumber min={1} max={5} precision={0} /></Form.Item>
        </Space>
        <Form.Item name="resultRelease" label="Release results" rules={[{ required: true }]}><Select options={[
          { value: 'after_close', label: 'After the quiz closes' }, { value: 'immediate', label: 'After submission' },
        ]} /></Form.Item>
        <Form.List name="questions" rules={[{ validator: async (_, value) => { if (!value?.length) throw new Error('Add at least one question'); } }]}>
          {(fields, { add, remove }, { errors }) => <>
            {fields.map((field, questionIndex) => <div key={field.key} style={{ border: '1px solid var(--ant-color-border, #ddd)', borderRadius: 8, padding: 16, marginBottom: 16 }}>
              <Space style={{ width: '100%', justifyContent: 'space-between' }}><strong>Question {questionIndex + 1}</strong>
                <Button danger onClick={() => remove(field.name)}>Remove question</Button></Space>
              <Form.Item name={[field.name, 'prompt']} label="Question" rules={[{ required: true, whitespace: true }]}><Input.TextArea maxLength={4000} /></Form.Item>
              <Form.List name={[field.name, 'options']}>
                {(choices, choiceActions) => <>
                  {choices.map((choice, index) => <div key={choice.key} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <Form.Item name={choice.name} label={`Choice ${index + 1}`} rules={[{ required: true, whitespace: true }]} style={{ flex: 1, minWidth: 0 }}>
                      <Input maxLength={1000} />
                    </Form.Item>
                    <Button style={{ marginTop: 30 }} disabled={choices.length <= 2} onClick={() => {
                      choiceActions.remove(choice.name);
                      form.setFieldValue(['questions', field.name, 'correctIndexes'], []);
                    }}>Remove choice</Button>
                  </div>)}
                  <Button disabled={choices.length >= 8} onClick={() => choiceActions.add('')}>Add choice</Button>
                </>}
              </Form.List>
              <Form.Item name={[field.name, 'multiple']} label="Multiple correct answers" valuePropName="checked"><Switch
                onChange={() => form.setFieldValue(['questions', field.name, 'correctIndexes'], [])} /></Form.Item>
              <Form.Item name={[field.name, 'correctIndexes']} label="Correct choices" rules={[{ required: true, type: 'array', min: 1 }]}>
                <Select mode="multiple" options={(watchedQuestions?.[field.name]?.options ?? []).map((_, index) => ({ value: index, label: `Choice ${index + 1}` }))} />
              </Form.Item>
              <Form.Item name={[field.name, 'points']} label="Points" rules={[{ required: true }]}><InputNumber min={1} max={100} precision={0} /></Form.Item>
            </div>)}
            <Button disabled={fields.length >= 50} onClick={() => add({ prompt: '', options: ['', '', '', ''], correctIndexes: [], multiple: false, points: 1 })}>Add question</Button>
            <Form.ErrorList errors={errors} />
          </>}
        </Form.List>
      </>}
    </Form>
  </Modal>;
}
