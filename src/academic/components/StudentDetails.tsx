import { Descriptions, Tag, Typography } from 'antd';
import type { Student } from '@/services/academic';
import { statusColors, statusLabels } from '@/services/academic';

export default function StudentDetails({ student }: { student: Student }) {
  return <>
    <Typography.Title level={3} style={{ marginTop: 0 }}>{student.fullName}</Typography.Title>
    <Descriptions bordered column={{ xs: 1, sm: 2 }} size="small">
      <Descriptions.Item label="Student ID">{student.studentCode}</Descriptions.Item>
      <Descriptions.Item label="Status"><Tag color={statusColors[student.status]}>{statusLabels[student.status]}</Tag></Descriptions.Item>
      <Descriptions.Item label="Email">{student.email}</Descriptions.Item>
      <Descriptions.Item label="Phone">{student.phone || '—'}</Descriptions.Item>
      <Descriptions.Item label="Date of birth">{student.dateOfBirth}</Descriptions.Item>
      <Descriptions.Item label="Gender">{student.gender[0].toUpperCase() + student.gender.slice(1)}</Descriptions.Item>
      <Descriptions.Item label="Major">{student.major}</Descriptions.Item>
      <Descriptions.Item label="Class">{student.className}</Descriptions.Item>
      <Descriptions.Item label="Enrollment year">{student.enrollmentYear}</Descriptions.Item>
      <Descriptions.Item label="Last updated">{new Date(student.updatedAt).toLocaleString('en-GB')}</Descriptions.Item>
      <Descriptions.Item label="Address" span={2}>{student.address || '—'}</Descriptions.Item>
      <Descriptions.Item label="Notes" span={2}><span style={{ whiteSpace: 'pre-wrap' }}>{student.notes || '—'}</span></Descriptions.Item>
    </Descriptions>
  </>;
}
