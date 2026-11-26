import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Alert, Button, Card, Skeleton, Typography } from 'antd';
import { api, errorMessage } from '@/services/academic';
import type { Student } from '@/services/academic';
import StudentDetails from './components/StudentDetails';

export default function MyProfile() {
  const { t: translate } = useTranslation();
  const [student, setStudent] = useState<Student | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    api<Student>('/api/students/me', { signal: controller.signal }).then(setStudent)
      .catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);
  return <div className="academic-page"><div className="academic-heading"><div><Typography.Title level={2}>{translate("My student profile")}</Typography.Title><Typography.Text type="secondary">{translate("Your academic record and contact information.")}</Typography.Text></div><Button loading={loading} onClick={() => setRevision(x => x + 1)}>{translate("Refresh")}</Button></div>
    <Alert type="info" showIcon message={translate("Read-only access")} description={translate("You can view only your own profile. Contact your teacher or administrator to request a correction.")} />
    <Card>{loading ? <Skeleton active /> : error ? <Alert type="error" showIcon message={translate(error)} action={<Button onClick={() => setRevision(x => x + 1)}>{translate("Retry")}</Button>} /> : student && <StudentDetails student={student} />}</Card>
  </div>;
}
