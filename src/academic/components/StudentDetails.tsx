import { useTranslation } from 'react-i18next';
import { Descriptions, Tag, Typography } from 'antd';
import type { Student } from '@/services/academic';
import { statusColors, statusLabels } from '@/services/academic';

export default function StudentDetails({ student }: { student: Student }) {
  const { t: translate } = useTranslation();
  return <>
    <Typography.Title level={3} style={{ marginTop: 0 }}>{student.fullName}</Typography.Title>
    <Descriptions bordered column={{ xs: 1, sm: 2 }} size="small">
      <Descriptions.Item label={translate("Student ID")}>{student.studentCode}</Descriptions.Item>
      <Descriptions.Item label={translate("Status")}><Tag color={statusColors[student.status]}>{translate(statusLabels[student.status])}</Tag></Descriptions.Item>
      <Descriptions.Item label={translate("Email")}>{student.email}</Descriptions.Item>
      <Descriptions.Item label={translate("Phone")}>{student.phone || '—'}</Descriptions.Item>
      <Descriptions.Item label={translate("Date of birth")}>{student.dateOfBirth}</Descriptions.Item>
      <Descriptions.Item label={translate("Gender")}>{translate(student.gender[0].toUpperCase() + student.gender.slice(1))}</Descriptions.Item>
      <Descriptions.Item label={translate("Major")}>{student.major}</Descriptions.Item>
      <Descriptions.Item label={translate("Class")}>{student.className}</Descriptions.Item>
      <Descriptions.Item label={translate("Enrollment year")}>{student.enrollmentYear}</Descriptions.Item>
      <Descriptions.Item label={translate("Last updated")}>{new Date(student.updatedAt).toLocaleString('en-GB')}</Descriptions.Item>
      <Descriptions.Item label={translate("Address")} span={2}>{student.address || '—'}</Descriptions.Item>
      <Descriptions.Item label={translate("Notes")} span={2}><span style={{ whiteSpace: 'pre-wrap' }}>{student.notes || '—'}</span></Descriptions.Item>
    </Descriptions>
  </>;
}
