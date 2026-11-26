import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';
import { Alert, App, Button, Checkbox, Input, Modal, Select, Space, Switch, Table, Tabs, Tag, Typography } from 'antd';
import { api, body, errorMessage } from '@/services/academic';
import { notificationLabels, type EventSettings, type NotificationChannel, type NotificationDelivery, type NotificationItem,
  type NotificationOptions, type NotificationPolicy, type NotificationPreferences } from '@/services/notifications';

const channelLabels = { in_app: 'Web / app inbox', zalo: 'Zalo (not connected)', push: 'Push (not connected)' };
function EventTable({ events, setEvents, disabled }: { events: EventSettings; setEvents: (value: EventSettings) => void; disabled: boolean }) {
  const { t: translate } = useTranslation();
  return <Table rowKey="type" pagination={false} scroll={{ x: 'max-content' }} dataSource={Object.keys(events).map(type => ({ type }))} columns={[
    { title: translate("Event"), render: (_, row) => translate(notificationLabels[row.type] ?? row.type) },
    ...(['in_app', 'zalo', 'push'] as NotificationChannel[]).map(channel => ({ title: translate(channelLabels[channel]),
      render: (_: unknown, row: { type: string }) => <Checkbox aria-label={(translate(notificationLabels[row.type] ?? row.type)) + ' ' + channel}
        checked={events[row.type][channel]} disabled={disabled} onChange={e => setEvents({ ...events, [row.type]: { ...events[row.type], [channel]: e.target.checked } })} /> })),
  ]} />;
}
export default function NotificationCenter({ onUnreadChange }: { onUnreadChange: (count: number) => void }) {
  const { t: translate } = useTranslation();
  const { message } = App.useApp();
  const [options, setOptions] = useState<NotificationOptions | null>(null);
  const [inbox, setInbox] = useState<NotificationItem[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [policy, setPolicy] = useState<NotificationPolicy | null>(null);
  const [scope, setScope] = useState<string>();
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(true);
  const [policyLoading, setPolicyLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [logError, setLogError] = useState('');
  const [policyError, setPolicyError] = useState('');
  const [revision, refresh] = useState(0);
  const [deliveries, setDeliveries] = useState<{ list: NotificationDelivery[]; total: number }>({ list: [], total: 0 });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [status, setStatus] = useState<string>();
  const [channel, setChannel] = useState<string>();
  const [type, setType] = useState<string>();
  const [inboxType, setInboxType] = useState<string>();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [retry, setRetry] = useState<NotificationDelivery | null>(null);
  const [retryReason, setRetryReason] = useState('');
  const requestId = useRef('');
  useEffect(() => { onUnreadChange(inbox.filter(row => !row.readAt).length); }, [inbox, onUnreadChange]);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    Promise.all([
      api<NotificationOptions>('/api/v1/notifications/options', { signal: controller.signal }),
      api<NotificationItem[]>('/api/v1/notifications', { signal: controller.signal }),
      api<NotificationPreferences>('/api/v1/notifications/preferences', { signal: controller.signal }),
    ]).then(([options, inbox, prefs]) => {
      if (controller.signal.aborted) return;
      setOptions(options); setInbox(inbox); setPreferences(prefs); setScope(value => value ?? options.scopes[0]?.id);
    }).catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);
  useEffect(() => {
    const controller = new AbortController(); setLogsLoading(true); setLogError('');
    const query = new URLSearchParams({ current: String(page), pageSize: String(pageSize) });
    if (status) query.set('status', status); if (channel) query.set('channel', channel); if (type) query.set('type', type);
    api<typeof deliveries>('/api/v1/notifications/deliveries?' + query, { signal: controller.signal })
      .then(value => { if (!controller.signal.aborted) setDeliveries(value); })
      .catch(error => { if (!controller.signal.aborted) setLogError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLogsLoading(false); });
    return () => controller.abort();
  }, [revision, page, pageSize, status, channel, type]);
  const canManage = options?.canManage;
  useEffect(() => {
    if (!canManage || scope === undefined) return;
    const controller = new AbortController(); setPolicyLoading(true); setPolicyError(''); setPolicy(null); setReason('');
    api<NotificationPolicy>('/api/v1/notifications/settings' + (scope ? '?branchId=' + encodeURIComponent(scope) : ''), { signal: controller.signal })
      .then(value => { if (!controller.signal.aborted) setPolicy(value); })
      .catch(error => { if (!controller.signal.aborted) setPolicyError(errorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setPolicyLoading(false); });
    return () => controller.abort();
  }, [canManage, scope, revision]);
  const markRead = async (row?: NotificationItem) => {
    setBusy(true);
    try {
      await api('/api/v1/notifications/' + (row ? row.id + '/read' : 'read-all'), { method: 'POST', body: body({}) });
      const at = new Date().toISOString(); setInbox(current => current.map(item => !row || row.id === item.id ? { ...item, readAt: item.readAt ?? at } : item));
    } catch (error) { message.error(translate(errorMessage(error))); }
    finally { setBusy(false); }
  };
  const externalNotice = <Alert type="info" showIcon style={{ marginBottom: 16 }} message={translate("Zalo and push are not connected")}
    description={translate("Selecting these channels only configures requested routing. Delivery history will show them as blocked if enabled. No external message is sent. Preference changes apply to future events and manual retry checks.")} />;
  return <>
    <Button loading={loading} disabled={busy} style={{ marginBottom: 16 }} onClick={() => refresh(value => value + 1)}>{translate("Reload notifications")}</Button>
    {error && <Alert type="error" message={translate(error)} />}
    <Tabs items={[
      { key: 'inbox', label: 'Inbox (' + inbox.filter(row => !row.readAt).length + ')', children: <>
        <Space wrap style={{ marginBottom: 16 }}>
          <Select allowClear placeholder={translate("Event type")} aria-label={translate("Inbox event type")} style={{ minWidth: 180 }} value={inboxType} onChange={setInboxType}
            options={options?.types.map(value => ({ value, label: translate(notificationLabels[value] ?? value) }))} />
          <Space>{translate("Unread only")}<Switch checked={unreadOnly} onChange={setUnreadOnly} /></Space>
          <Button disabled={busy || !inbox.some(row => !row.readAt)} onClick={() => void markRead()}>{translate("Mark all as read")}</Button>
        </Space>
        <Table<NotificationItem> rowKey="id" loading={loading} dataSource={inbox.filter(row => (!unreadOnly || !row.readAt) && (!inboxType || (row.eventType ?? 'general') === inboxType))}
          scroll={{ x: 'max-content' }} columns={[
            { title: translate("Type"), render: (_, row) => translate(notificationLabels[row.eventType ?? 'general'] ?? row.eventType ?? '') },
            { title: translate("Message"), dataIndex: 'message' }, { title: translate("Received"), render: (_, row) => new Date(row.createdAt).toLocaleString() },
            { title: translate("Status"), render: (_, row) => row.readAt ? <Tag>{translate("Read")}</Tag> : <Button disabled={busy} onClick={() => void markRead(row)}>{translate("Mark as read")}</Button> },
          ]} />
      </> },
      { key: 'preferences', label: translate("My preferences"), children: <>{externalNotice}
        {preferences && <><EventTable events={preferences.events} disabled={busy || loading}
          setEvents={events => setPreferences({ ...preferences, events })} />
          <Button type="primary" style={{ marginTop: 16 }} loading={busy} disabled={loading || !!error} onClick={async () => {
            setBusy(true);
            try {
              const saved = await api<NotificationPreferences>('/api/v1/notifications/preferences', { method: 'PUT', body: body(preferences) });
              setPreferences(saved); message.success(translate("Preferences saved"));
            } catch (error) { message.error(translate(errorMessage(error))); }
            finally { setBusy(false); }
          }}>{translate("Save my preferences")}</Button></>}
      </> },
      { key: 'history', label: translate("Delivery history"), children: <>
        <Typography.Paragraph type="secondary">{canManage ? 'Only delivery records within your management scope are shown.' : 'Only your own delivery records are shown.'}{" " + translate("Delivered means saved to the in-app inbox, not read by the recipient.")}</Typography.Paragraph>
        <Space wrap style={{ marginBottom: 16 }}>
          <Select allowClear placeholder={translate("Status")} aria-label={translate("Delivery status")} style={{ minWidth: 130 }} value={status}
            onChange={value => { setStatus(value); setPage(1); }} options={['delivered', 'suppressed', 'blocked'].map(value => ({ value, label: translate("status." + value, { defaultValue: value }) }))} />
          <Select allowClear placeholder={translate("Channel")} aria-label={translate("Delivery channel")} style={{ minWidth: 180 }} value={channel}
            onChange={value => { setChannel(value); setPage(1); }} options={options?.channels.map(value => ({ value, label: translate(channelLabels[value]) }))} />
          <Select allowClear placeholder={translate("Event type")} aria-label={translate("Delivery event type")} style={{ minWidth: 180 }} value={type}
            onChange={value => { setType(value); setPage(1); }} options={options?.types.map(value => ({ value, label: translate(notificationLabels[value] ?? value) }))} />
        </Space>
        {logError && <Alert type="error" message={logError} />}
        <Table<NotificationDelivery> rowKey="id" loading={logsLoading} dataSource={deliveries.list} scroll={{ x: 'max-content' }}
          pagination={{ current: page, pageSize, total: deliveries.total, onChange: (page, size) => { setPage(page); setPageSize(size); } }}
          expandable={{ expandedRowRender: row => <Table rowKey="id" dataSource={row.attempts} pagination={false} columns={[
            { title: translate("Attempted"), render: (_, attempt) => new Date(attempt.at).toLocaleString() }, { title: translate("Status"), dataIndex: 'status' },
            { title: translate("Result"), dataIndex: 'reason' }, { title: translate("Operator reason"), dataIndex: 'operatorReason' },
          ]} /> }} columns={[
            { title: translate("Event / class"), render: (_, row) => <>{translate(notificationLabels[row.event.type] ?? row.event.type)}<br />{row.className}</> },
            { title: translate("Student"), dataIndex: 'studentName' }, { title: translate("Recipient"), dataIndex: 'recipientName' },
            { title: translate("Message"), render: (_, row) => row.event.message },
            { title: translate("Channel"), render: (_, row) => translate(channelLabels[row.channel]) },
            { title: translate("Status"), render: (_, row) => <><Tag color={row.status === 'delivered' ? 'green' : row.status === 'blocked' ? 'orange' : 'default'}>{translate(`status.${row.status}`, { defaultValue: row.status })}</Tag>{row.reason}</> },
            { title: translate("Actions"), render: (_, row) => row.canRetry && <Button disabled={busy} onClick={() => {
              setRetry(row); setRetryReason(''); requestId.current = crypto.randomUUID();
            }}>{translate("Re-check delivery")}</Button> },
          ]} />
      </> },
      ...(canManage ? [{ key: 'settings', label: translate("Center / branch policy"), children: <>{externalNotice}
        <Select aria-label={translate("Policy scope")} style={{ minWidth: 220, marginBottom: 16 }} value={scope} disabled={busy || policyLoading}
          onChange={setScope} options={options?.scopes.map(row => ({ value: row.id, label: row.name }))} />
        {policyError && <Alert type="error" message={policyError} />}
        {policy && <><Typography.Paragraph>{policy.branchId ? policy.inherited
          ? 'Currently inherits center defaults. Saving creates a full branch override.'
          : 'This branch overrides all event settings. Center changes do not alter this override.' : 'Center defaults apply to branches without an override.'}</Typography.Paragraph>
          <EventTable events={policy.events} disabled={busy || policyLoading} setEvents={events => setPolicy({ ...policy, events })} />
          <Input.TextArea aria-label={translate("Policy change reason")} placeholder={translate("Change reason (required)")} maxLength={500} style={{ marginTop: 16 }}
            value={reason} disabled={busy} onChange={e => setReason(e.target.value)} />
          <Button type="primary" style={{ marginTop: 16 }} loading={busy} disabled={policyLoading || !reason.trim()} onClick={async () => {
            setBusy(true); setPolicyError('');
            try {
              const saved = await api<NotificationPolicy>('/api/v1/notifications/settings', { method: 'PUT',
                body: body({ branchId: policy.branchId, revision: policy.revision, baseRevision: policy.baseRevision, events: policy.events, reason }) });
              setPolicy(saved); setReason(''); message.success(translate("Delivery policy saved"));
            } catch (error) { setPolicyError(errorMessage(error)); }
            finally { setBusy(false); }
          }}>{translate("Save delivery policy")}</Button>
          <Typography.Title level={5}>{translate("Policy change history")}</Typography.Title>
          <Table rowKey="id" dataSource={policy.history} columns={[{ title: translate("Changed"), render: (_, row) => new Date(row.at).toLocaleString() },
            { title: translate("Actor"), dataIndex: 'changedBy' }, { title: translate("Reason"), dataIndex: 'reason' }]} />
        </>}
      </> }] : []),
    ]} />
    <Modal title={translate("Re-check delivery")} open={!!retry} confirmLoading={busy} onCancel={() => { if (!busy) setRetry(null); }}
      okButtonProps={{ disabled: !retryReason.trim() }} onOk={async () => {
        if (!retry || busy) return;
        setBusy(true);
        try {
          const result = await api<NotificationDelivery>('/api/v1/notifications/deliveries/' + retry.id + '/retry', { method: 'POST',
            body: body({ revision: retry.revision, requestId: requestId.current, reason: retryReason }) });
          if (result.status === 'delivered') message.success(translate("Saved to the in-app inbox"));
          else message.info(result.status + ': ' + result.reason);
          setRetry(null); refresh(value => value + 1);
        } catch (error) { message.error(translate(errorMessage(error))); }
        finally { setBusy(false); }
      }}>
      <Typography.Paragraph>{translate("Current policy, recipient preferences and access are checked again. Already delivered messages are not duplicated. Unconnected external channels stay blocked.")}</Typography.Paragraph>
      <Input.TextArea aria-label={translate("Delivery re-check reason")} placeholder={translate("Reason (required)")} maxLength={500} value={retryReason} disabled={busy} onChange={e => setRetryReason(e.target.value)} />
    </Modal>
  </>;
}
