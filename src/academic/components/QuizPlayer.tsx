import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';
import { Alert, App, Button, Checkbox, Modal, Popconfirm, Radio, Space, Tag, Typography } from 'antd';
import { api, body, errorMessage } from '@/services/academic';
import type { QuizAttempt } from '@/services/study';

export default function QuizPlayer({ initial, studentId, onClose }: { initial: QuizAttempt; studentId?: string | null; onClose: () => void }) {
  const { t: translate } = useTranslation();
  const { message, modal } = App.useApp();
  const [attempt, setAttempt] = useState(initial);
  const [clock, setClock] = useState(Date.now());
  const [offset, setOffset] = useState(Date.parse(initial.serverTime) - Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState<{ questionId: string; optionIds: string[] } | null>(null);
  const expiryRequested = useRef(false);
  const owner = attempt.studentId === studentId;
  const seconds = Math.max(0, Math.ceil((Date.parse(attempt.endsAt) - clock - offset) / 1000));
  const endpoint = `/api/v1/attempts/${attempt.id}`;
  const update = (result: QuizAttempt) => { setAttempt(result); setOffset(Date.parse(result.serverTime) - Date.now()); };
  const reload = async () => {
    setBusy(true); setError('');
    try { update(await api<QuizAttempt>(endpoint)); setPending(null); }
    catch (error) { setError(errorMessage(error)); }
    finally { setBusy(false); }
  };
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!attempt.submittedAt && seconds === 0 && !busy && !expiryRequested.current) {
      expiryRequested.current = true;
      void reload();
    }
  }, [seconds, busy, attempt.submittedAt]);
  const saveAnswer = async (questionId: string, optionIds: string[]) => {
    if (busy) return;
    setPending({ questionId, optionIds }); setBusy(true); setError('');
    try {
      update(await api<QuizAttempt>(endpoint + '/answers', { method: 'PUT',
        body: body({ revision: attempt.revision, questionId, optionIds }) }));
      setPending(null);
    } catch (error) { setError(errorMessage(error)); }
    finally { setBusy(false); }
  };
  const editable = owner && !attempt.submittedAt && seconds > 0 && !busy && !pending;
  const close = () => {
    if (busy) { message.info(translate("Wait for the current request to finish before closing.")); return; }
    if (pending) {
      modal.confirm({ title: translate("Leave with an unsaved answer?"),
        content: 'The unsaved choice will be discarded. You can resume your saved attempt before the deadline.',
        okText: translate("Leave without saving"), onOk: onClose });
      return;
    }
    onClose();
  };
  return <Modal title={attempt.title} open width={900} maskClosable={false} onCancel={close}
    footer={<Space wrap>
      <Button disabled={busy} onClick={close}>{translate("Close")}</Button>
      <Button disabled={busy} onClick={() => void reload()}>{translate("Reload saved attempt")}</Button>
      {!attempt.submittedAt && owner && <Popconfirm title={translate("Submit this attempt? Unanswered questions receive zero points.")} onConfirm={async () => {
        if (busy || pending) return;
        setBusy(true); setError('');
        try { update(await api<QuizAttempt>(endpoint + '/submit', { method: 'POST', body: body({}) })); }
        catch (error) { setError(errorMessage(error)); }
        finally { setBusy(false); }
      }}><Button type="primary" loading={busy} disabled={!!pending || seconds === 0}>{translate("Submit quiz")}</Button></Popconfirm>}
    </Space>}>
    <Space direction="vertical" style={{ width: '100%' }}>
      <Typography.Text>{attempt.studentName}</Typography.Text>
      {attempt.submittedAt ? <Alert type="success" message={attempt.score === null ? 'Submitted · Results will be available after the quiz closes' :
        `Score: ${attempt.score} / ${attempt.maxScore}`} description={attempt.endedReason || undefined} /> :
        <Alert type={seconds < 60 ? 'warning' : 'info'} message={`Time remaining: ${Math.floor(seconds / 60)}m ${seconds % 60}s`}
          description={translate("Each answer is saved automatically. Keep this page open until the saved answer is confirmed.")} />}
      {error && <Alert type="error" message={translate(error)} action={pending && seconds > 0 ?
        <Button disabled={busy} onClick={() => void saveAnswer(pending.questionId, pending.optionIds)}>{translate("Retry saving answer")}</Button> : undefined} />}
      {attempt.questions.map((question, index) => {
        const selected = pending?.questionId === question.id ? pending.optionIds :
          attempt.answers.find(row => row.questionId === question.id)?.optionIds ?? [];
        const options = question.options.map(option => ({ value: option.id, label: <>{option.text}
          {question.correctOptionIds?.includes(option.id) && <Tag color="green">{translate("Correct answer")}</Tag>}</> }));
        return <div key={question.id} style={{ borderBottom: '1px solid var(--ant-color-border, #ddd)', padding: '16px 0' }}>
          <Typography.Paragraph style={{ whiteSpace: 'pre-wrap' }}><strong>{index + 1}. {question.prompt}</strong> ({question.points} points)</Typography.Paragraph>
          {question.multiple ? <Checkbox.Group style={{ display: 'flex', flexDirection: 'column', gap: 12 }} options={options}
            value={selected} disabled={!editable} onChange={values => void saveAnswer(question.id, values as string[])} /> :
            <Radio.Group style={{ display: 'flex', flexDirection: 'column', gap: 12 }} options={options}
              value={selected[0]} disabled={!editable} onChange={event => void saveAnswer(question.id, [event.target.value])} />}
        </div>;
      })}
      <Typography.Text type="secondary">{busy ? 'Saving…' : pending ? 'Answer not saved yet' : 'Saved answers are up to date'}</Typography.Text>
    </Space>
  </Modal>;
}
