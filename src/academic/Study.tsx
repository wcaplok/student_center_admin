import { useTranslation } from 'react-i18next';
import QuestionBank from './components/QuestionBank';
import { useEffect, useState } from 'react';
import { Alert, App, Button, Card, Modal, Popconfirm, Space, Table, Tabs, Tag, Typography } from 'antd';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/store';
import { api, body, errorMessage } from '@/services/academic';
import type { Assignment, Quiz, QuizAttempt } from '@/services/study';
import StudyEditor from './components/StudyEditor';
import SubmissionWork from './components/SubmissionWork';
import QuizPlayer from './components/QuizPlayer';

export default observer(function Study() {
  const { t: translate } = useTranslation();
  const { UserStore } = useStore();
  const { message } = App.useApp();
  const author = UserStore.hasAnyRole(['admin', 'teacher']);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [classes, setClasses] = useState<{ id: string; name: string; active: boolean }[]>([]);
  const [loading, setLoading] = useState(true);
  const [bankOpen, setBankOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [kind, setKind] = useState<'assignments' | 'quizzes'>('assignments');
  const [editor, setEditor] = useState<{ kind: typeof kind; existing: Assignment | Quiz | null } | null>(null);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [attemptList, setAttemptList] = useState<QuizAttempt[] | null>(null);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    Promise.all([
      api<Assignment[]>('/api/v1/assignments', { signal: controller.signal }),
      api<Quiz[]>('/api/v1/quizzes', { signal: controller.signal }),
      api<typeof classes>('/api/v1/classes', { signal: controller.signal }),
    ]).then(([assignments, quizzes, classes]) => {
      if (controller.signal.aborted) return;
      setAssignments(assignments); setQuizzes(quizzes); setClasses(classes);
    }).catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);
  const mutate = async (path: string, method = 'POST') => {
    setBusy(true);
    try {
      await api('/api/v1/' + path, { method, ...(method === 'POST' ? { body: body({}) } : {}) });
      setRevision(value => value + 1); message.success(translate("Saved"));
    } catch (error) { message.error(translate(errorMessage(error))); }
    finally { setBusy(false); }
  };
  const draftActions = (row: Assignment | Quiz, resource: typeof kind) => row.canManage && !row.publishedAt && <>
    <Button disabled={busy} onClick={() => setEditor({ kind: resource, existing: row })}>{translate("Edit draft")}</Button>
    <Popconfirm title={translate("Publish to this class? Published content is retained as a fixed version.")} onConfirm={() => mutate(`${resource}/${row.id}/publish`)}>
      <Button type="primary" disabled={busy}>{translate("Publish")}</Button>
    </Popconfirm>
    <Popconfirm title={translate("Delete this draft?")} onConfirm={() => mutate(`${resource}/${row.id}`, 'DELETE')}><Button danger disabled={busy}>{translate("Delete draft")}</Button></Popconfirm>
  </>;
  return <div className="academic-page">
    <div className="academic-heading"><div><Typography.Title level={2}>{translate("Assignments & quizzes")}</Typography.Title>
      <Typography.Text type="secondary">{translate("Submit homework, follow feedback and take multiple-choice quizzes for your classes.")}</Typography.Text></div>
      <Space><Button loading={loading} onClick={() => setRevision(value => value + 1)}>{translate("Refresh")}</Button>
        {author && <Button onClick={() => setBankOpen(true)}>{translate("Question bank")}</Button>}
        {author && <Button type="primary" disabled={loading || !!error} onClick={() => setEditor({ kind, existing: null })}>{translate("Create") + " "}{kind === 'assignments' ? 'assignment' : 'quiz'}</Button>}</Space>
    </div>
    {error ? <Alert type="error" showIcon message={translate(error)} /> : <Card><Tabs activeKey={kind}
      onChange={key => setKind(key as typeof kind)} items={[
        { key: 'assignments', label: translate("Homework"), children: <Table<Assignment> rowKey="id" loading={loading} dataSource={assignments} scroll={{ x: 'max-content' }} columns={[
          { title: translate("Title"), dataIndex: 'title' }, { title: translate("Class"), dataIndex: 'className' },
          { title: translate("Deadline"), render: (_, row) => new Date(row.dueAt).toLocaleString() },
          { title: translate("Status"), render: (_, row) => <Tag>{row.publishedAt ? translate("Published") : translate("Draft")}</Tag> },
          { title: translate("Actions"), render: (_, row) => <Space wrap>{draftActions(row, 'assignments')}
            {row.publishedAt && <Button onClick={() => setAssignment(row)}>{row.canSubmit ? 'My work' : 'Submitted work'}</Button>}</Space> },
        ]} /> },
        { key: 'quizzes', label: translate("Multiple-choice quizzes"), children: <Table<Quiz> rowKey="id" loading={loading} dataSource={quizzes} scroll={{ x: 'max-content' }} columns={[
          { title: translate("Title"), dataIndex: 'title' }, { title: translate("Class"), dataIndex: 'className' },
          { title: translate("Window"), render: (_, row) => <>{new Date(row.opensAt).toLocaleString()}<br />{new Date(row.closesAt).toLocaleString()}</> },
          { title: translate("Details"), render: (_, row) => `${row.questionCount} questions · ${row.durationMinutes} min · ${row.maxAttempts} attempt(s)` },
          { title: translate("Status"), render: (_, row) => <Tag>{row.publishedAt ? translate("Published") : translate("Draft")}</Tag> },
          { title: translate("Best score"), render: (_, row) => row.bestScore === null ? '—' : `${row.bestScore} / ${row.maxScore}` },
          { title: translate("Actions"), render: (_, row) => <Space wrap>{draftActions(row, 'quizzes')}
            {row.canAttempt && <Button type="primary" disabled={busy} onClick={async () => {
              setBusy(true);
              try { setAttempt(await api<QuizAttempt>(`/api/v1/quizzes/${row.id}/attempts`, { method: 'POST', body: body({}) })); }
              catch (error) { message.error(translate(errorMessage(error))); }
              finally { setBusy(false); }
            }}>{translate("Start / continue")}</Button>}
            {row.publishedAt && <Button disabled={busy} onClick={async () => {
              setBusy(true);
              try { setAttemptList(await api<QuizAttempt[]>(`/api/v1/quizzes/${row.id}/attempts`)); }
              catch (error) { message.error(translate(errorMessage(error))); }
              finally { setBusy(false); }
            }}>{translate("Attempts & results")}</Button>}
          </Space> },
        ]} /> },
      ]} /></Card>}
    {bankOpen && <Modal title={translate("Question bank")} open width={1200} footer={null} onCancel={() => setBankOpen(false)}><QuestionBank /></Modal>}
    {editor && <StudyEditor kind={editor.kind} existing={editor.existing} classes={classes}
      onClose={() => setEditor(null)} onSaved={() => { setEditor(null); setRevision(value => value + 1); }} />}
    {assignment && <SubmissionWork assignment={assignment} canSubmit={assignment.canSubmit} onClose={() => { setAssignment(null); setRevision(value => value + 1); }} />}
    {attempt && <QuizPlayer key={attempt.id} initial={attempt} studentId={UserStore.userInfo?.studentId}
      onClose={() => { setAttempt(null); setAttemptList(null); setRevision(value => value + 1); }} />}
    <Modal title={translate("Attempts & results")} open={!!attemptList && !attempt} width={800} footer={null} onCancel={() => setAttemptList(null)}>
      <Table<QuizAttempt> rowKey="id" dataSource={attemptList ?? []} columns={[
        { title: translate("Student"), dataIndex: 'studentName' },
        { title: translate("Status"), render: (_, row) => row.submittedAt ? 'Submitted' : 'In progress' },
        { title: translate("Score"), render: (_, row) => row.score === null ? 'Awaiting result' : `${row.score} / ${row.maxScore}` },
        { title: translate("Actions"), render: (_, row) => <Button onClick={async () => {
          try { setAttempt(await api<QuizAttempt>(`/api/v1/attempts/${row.id}`)); }
          catch (error) { message.error(translate(errorMessage(error))); }
        }}>{translate("View")}</Button> },
      ]} />
    </Modal>
  </div>;
});
