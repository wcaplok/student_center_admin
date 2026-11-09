import { Col, Form, Input, InputNumber, Row, Select } from 'antd';
import { statusLabels } from '@/services/academic';

export default function StudentForm() {
  return <Row gutter={16}>
    <Col xs={24} sm={12}><Form.Item name="studentCode" label="Student ID" rules={[{ required: true }, { pattern: /^[A-Za-z0-9_-]{1,30}$/, message: 'Use up to 30 letters, digits, underscores, or hyphens' }]}><Input maxLength={30} placeholder="SV2024001" /></Form.Item></Col>
    <Col xs={24} sm={12}><Form.Item name="fullName" label="Full name" rules={[{ required: true, whitespace: true, max: 120 }]}><Input maxLength={120} /></Form.Item></Col>
    <Col xs={24} sm={12}><Form.Item name="email" label="Email" rules={[{ required: true }, { type: 'email' }]}><Input maxLength={254} /></Form.Item></Col>
    <Col xs={24} sm={12}><Form.Item name="phone" label="Phone" rules={[{ pattern: /^\+?[\d\s().-]{7,30}$/, message: 'Enter a valid phone number' }]}><Input maxLength={30} /></Form.Item></Col>
    <Col xs={24} sm={12}><Form.Item name="dateOfBirth" label="Date of birth" rules={[{ required: true }]}><Input type="date" max={new Date().toISOString().slice(0, 10)} /></Form.Item></Col>
    <Col xs={24} sm={12}><Form.Item name="gender" label="Gender" rules={[{ required: true }]}><Select options={['male', 'female', 'other'].map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} /></Form.Item></Col>
    <Col xs={24} sm={12}><Form.Item name="major" label="Major" rules={[{ required: true, whitespace: true, max: 100 }]}><Input maxLength={100} placeholder="Computer Science" /></Form.Item></Col>
    <Col xs={24} sm={12}><Form.Item name="className" label="Class" rules={[{ required: true, whitespace: true, max: 60 }]}><Input maxLength={60} placeholder="CS-2024-A" /></Form.Item></Col>
    <Col xs={24} sm={12}><Form.Item name="enrollmentYear" label="Enrollment year" rules={[{ required: true }]}><InputNumber min={1950} max={new Date().getFullYear() + 1} precision={0} style={{ width: '100%' }} /></Form.Item></Col>
    <Col xs={24} sm={12}><Form.Item name="status" label="Status" rules={[{ required: true }]}><Select options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))} /></Form.Item></Col>
    <Col span={24}><Form.Item name="address" label="Address"><Input maxLength={300} /></Form.Item></Col>
    <Col span={24}><Form.Item name="notes" label="Notes"><Input.TextArea maxLength={2000} rows={3} showCount /></Form.Item></Col>
  </Row>;
}
