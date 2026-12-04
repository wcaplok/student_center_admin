import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Alert, Button, Card, Checkbox, Modal, Table, Tooltip, Typography, theme } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, EditOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { api, body, errorMessage } from '@/services/academic';
import type { RoleDefinition } from '@/services/academic';

const actions = { read: 'View', 'read-own': 'View own profile', create: 'Add', edit: 'Edit', delete: 'Delete' } as const;
type StudentPermission = keyof typeof actions;

const permissionIcons = {
  Allowed: CheckCircleOutlined, Denied: CloseCircleOutlined, 'Own only': UserOutlined, Protected: LockOutlined,
};

function PermissionIcon({ status }: { status: keyof typeof permissionIcons }) {
  const { t: translate } = useTranslation();
  const { token } = theme.useToken();
  const Icon = permissionIcons[status];
  const color = { Allowed: token.colorSuccess, Denied: token.colorTextSecondary,
    'Own only': token.colorInfo, Protected: token.colorTextSecondary }[status];
  const label = translate(status);
  return <Tooltip title={label}>
    <span role="img" aria-label={label} style={{ color, fontSize: 17 }}><Icon aria-hidden /></span>
  </Tooltip>;
}

export default function Roles() {
  const { t: translate } = useTranslation();
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<RoleDefinition>();
  const [permissions, setPermissions] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const save = async () => {
    if (!selected || saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const updated = await api<RoleDefinition>('/api/roles/' + selected.code, {
        method: 'PUT', body: body({ permissions }),
      });
      setRoles(current => current.map(role => role.code === updated.code ? updated : role));
      setSelected(undefined);
    } catch (error) {
      setSaveError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    api<RoleDefinition[]>('/api/roles', { signal: controller.signal }).then(setRoles)
      .catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);
  return <div className="academic-page"><div className="academic-heading"><div><Typography.Title level={2}>{translate("Roles & permissions")}</Typography.Title><Typography.Text type="secondary">{translate("Access rules enforced by the API for every request.")}</Typography.Text></div></div>
    <Alert type="info" showIcon message={translate("Student record permissions")}
      description={translate("Changes apply to all accounts with the selected role, within their existing record scope.")} />
    <Card>{error && <Alert type="error" message={translate(error)} action={<Button onClick={() => setRevision(x => x + 1)}>{translate("Retry")}</Button>} />}
      <Table<RoleDefinition> rowKey="code" dataSource={error ? [] : roles} loading={loading} pagination={false} scroll={{ x: 950 }} columns={[
        { title: translate("Role"), dataIndex: 'name', width: 150, render: (name: string) => translate(name) }, { title: translate("Record access"), dataIndex: 'scope', width: 160, render: (scope: string) => translate(scope) },
        ...(['read', 'create', 'edit', 'delete'] as const).map(action => ({
          title: translate(actions[action]), key: action, width: 100, align: 'center' as const,
          render: (_: unknown, role: RoleDefinition) => <PermissionIcon status={role.permissions.includes(action)
            ? 'Allowed' : action === 'read' && role.permissions.includes('read-own') ? 'Own only' : 'Denied'} />,
        })),
        { title: translate("Manage accounts"), key: 'accounts', align: 'center',
          render: (_, role) => <PermissionIcon status={role.code === 'admin' ? 'Allowed' : 'Denied'} /> },
        { title: translate("Actions"), key: 'actions', align: 'center', render: (_, role) => role.configurablePermissions?.length
          ? <Tooltip title={translate("Edit permissions")} trigger={['hover', 'focus']}>
              <Button icon={<EditOutlined />} aria-label={translate("Edit permissions") + ' · ' + translate(role.name)}
                onClick={() => { setSelected(role); setPermissions(role.permissions); setSaveError(''); }} />
            </Tooltip>
          : <PermissionIcon status="Protected" /> },
      ]} />
    </Card>
    {selected && <Modal open title={translate("Edit permissions") + ' · ' + translate(selected.name)}
      onCancel={() => { if (!saving) setSelected(undefined); }} onOk={() => void save()}
      okText={translate("Save")} confirmLoading={saving}>
      {saveError && <Alert type="error" message={translate(saveError)} />}
      <Checkbox.Group style={{ display: 'grid', gap: 12, marginBlock: 16 }} value={permissions}
        options={selected.configurablePermissions.map(action => ({
          value: action, label: translate(actions[action as StudentPermission]),
          disabled: action === 'edit' && !permissions.includes('read'),
        }))}
        onChange={values => setPermissions(values.filter(action => action !== 'edit' || values.includes('read')))} />
    </Modal>}
  </div>;
}
