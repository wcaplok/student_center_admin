import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Alert, Button, Card, Table, Tag, Typography } from 'antd';
import { api, errorMessage } from '@/services/academic';
import type { RoleDefinition } from '@/services/academic';

export default function Roles() {
  const { t: translate } = useTranslation();
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    api<RoleDefinition[]>('/api/roles', { signal: controller.signal }).then(setRoles)
      .catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);
  return <div className="academic-page"><div className="academic-heading"><div><Typography.Title level={2}>{translate("Roles & permissions")}</Typography.Title><Typography.Text type="secondary">{translate("Access rules enforced by the API for every request.")}</Typography.Text></div></div>
    <Alert type="info" showIcon message={translate("Six predefined roles")} description="Admin confirms branch assignments, class assignments and parent–student links on Accounts & access. The API checks each record against these assignments." />
    <Card>{error && <Alert type="error" message={translate(error)} action={<Button onClick={() => setRevision(x => x + 1)}>{translate("Retry")}</Button>} />}
      <Table<RoleDefinition> rowKey="code" dataSource={error ? [] : roles} loading={loading} pagination={false} scroll={{ x: 950 }} columns={[
        { title: translate("Role"), dataIndex: 'name', width: 150 }, { title: translate("Record access"), dataIndex: 'scope', width: 160 },
        ...['read', 'create', 'edit', 'delete'].map(action => ({ title: ({ read: 'View', create: 'Add', edit: 'Edit', delete: 'Delete' } as Record<string, string>)[action], key: action, width: 100, render: (_: unknown, role: RoleDefinition) => role.permissions.includes(action) ? <Tag color="green">{translate("Allowed")}</Tag> : action === 'read' && role.permissions.includes('read-own') ? <Tag color="blue">{translate("Own only")}</Tag> : <Tag>{translate("Denied")}</Tag> })),
        { title: translate("Manage accounts"), key: 'accounts', render: (_, role) => role.code === 'admin' ? <Tag color="green">{translate("Allowed")}</Tag> : <Tag>{translate("Denied")}</Tag> },
        { title: translate("Description"), dataIndex: 'description', width: 290 },
      ]} />
    </Card>
  </div>;
}
