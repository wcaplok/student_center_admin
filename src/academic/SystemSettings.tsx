import { useEffect, useState } from 'react';
import { Alert, App, Button, Card, Form, InputNumber, Select, Space, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { api, body, errorMessage } from '@/services/academic';
import { systemSettingsPath, type SystemSettings } from '@/services/systemSettings';

export default function SystemSettingsPage() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [form] = Form.useForm<SystemSettings>();
  const [saved, setSaved] = useState<SystemSettings>();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);
  const [rate, setRate] = useState<number | null>(null);
  const [units, setUnits] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    api<SystemSettings>(systemSettingsPath, { signal: controller.signal }).then(settings => {
      if (controller.signal.aborted) return;
      form.setFieldsValue(settings);
      setSaved(settings);
    }).catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); });
    return () => controller.abort();
  }, [form, revision]);

  const save = async (values: SystemSettings) => {
    setSaving(true);
    setError('');
    try {
      const settings = await api<SystemSettings>(systemSettingsPath, { method: 'PUT', body: body(values) });
      if (settings.salaryMode !== saved?.salaryMode) setUnits(null);
      setSaved(settings);
      form.setFieldsValue(settings);
      message.success(t('Saved'));
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return <div className="academic-page">
    <Typography.Title level={2}>{t('System settings')}</Typography.Title>
    {error && <Alert type="error" showIcon message={t(error)} action={!saved && <Button onClick={() => {
      setError(''); setRevision(value => value + 1);
    }}>{t('Retry')}</Button>} />}
    <Card loading={!saved && !error}>
      <Form form={form} layout="vertical" disabled={!saved || saving} onFinish={save} style={{ maxWidth: 560 }}>
        <Form.Item name="tuitionMode" label={t('Default tuition calculation')} rules={[{ required: true }]}
          extra={t('Applies to new billing plans. You can choose a different method when creating a plan.')}>
          <Select options={[
            { value: 'fixed_period', label: t('Monthly tuition') },
            { value: 'per_session', label: t('Tuition per session') },
          ]} />
        </Form.Item>
        <Form.Item name="salaryMode" label={t('Staff salary calculation')} rules={[{ required: true }]}>
          <Select options={[
            { value: 'hourly', label: t('Hourly pay') },
            { value: 'per_session', label: t('Pay per session') },
          ]} />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={saving}>{t('Save')}</Button>
      </Form>
    </Card>
    {saved && <Card title={t('Salary estimate')}>
      <Space wrap align="start">
        <label>{t('Pay rate (VND)')}<br /><InputNumber min={0} max={1000000000} precision={0} value={rate} onChange={setRate} /></label>
        <label>{t(saved.salaryMode === 'hourly' ? 'Hours worked' : 'Sessions worked')}<br />
          <InputNumber min={0} max={10000} precision={saved.salaryMode === 'hourly' ? 2 : 0} value={units} onChange={setUnits} /></label>
      </Space>
      {rate !== null && units !== null && <Typography.Paragraph style={{ marginTop: 16 }}>
        {t('Estimated pay')} · <strong>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Math.round(rate * units))}</strong>
      </Typography.Paragraph>}
    </Card>}
  </div>;
}
