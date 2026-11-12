import { Button, Form, Input, InputNumber, Select, Switch } from 'antd';
import type { FormInstance } from 'antd';

export default function QuestionFields({ name, options, form }: {
  name: number; options: string[]; form: FormInstance;
}) {
  return <>
    <Form.Item name={[name, 'prompt']} label="Question" rules={[{ required: true, whitespace: true }]}><Input.TextArea maxLength={4000} /></Form.Item>
    <Form.List name={[name, 'options']}>
      {(choices, actions) => <>
        {choices.map((choice, index) => <div key={choice.key} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <Form.Item name={choice.name} label={`Choice ${index + 1}`} rules={[{ required: true, whitespace: true }]} style={{ flex: 1, minWidth: 0 }}>
            <Input maxLength={1000} />
          </Form.Item>
          <Button style={{ marginTop: 30 }} disabled={choices.length <= 2} onClick={() => {
            actions.remove(choice.name); form.setFieldValue(['questions', name, 'correctIndexes'], []);
          }}>Remove choice</Button>
        </div>)}
        <Button disabled={choices.length >= 8} onClick={() => actions.add('')}>Add choice</Button>
      </>}
    </Form.List>
    <Form.Item name={[name, 'multiple']} label="Multiple correct answers" valuePropName="checked"><Switch
      onChange={() => form.setFieldValue(['questions', name, 'correctIndexes'], [])} /></Form.Item>
    <Form.Item name={[name, 'correctIndexes']} label="Correct choices" rules={[{ required: true, type: 'array', min: 1 }]}><Select
      mode="multiple" options={options.map((_, index) => ({ value: index, label: `Choice ${index + 1}` }))} /></Form.Item>
    <Form.Item name={[name, 'points']} label="Points" rules={[{ required: true }]}><InputNumber min={1} max={100} precision={0} /></Form.Item>
  </>;
}
