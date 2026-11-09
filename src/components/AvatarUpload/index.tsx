import { useRef, useState } from 'react';
import { App, Avatar, Button, Space, Typography } from 'antd';
import { DeleteOutlined, UploadOutlined, UserOutlined } from '@ant-design/icons';
import ImageCropper from '@/components/ImageCropper';

interface AvatarUploadProps {
  value?: string;
  onChange?: (url: string) => void;
  disabled?: boolean;
}

// A controlled form field: choosing/cropping affects only the draft. The parent
// account form decides when and where to persist it; cancel never uploads.
export default function AvatarUpload({ value, onChange, disabled = false }: AvatarUploadProps) {
  const { message } = App.useApp();
  const input = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState('');
  const [reading, setReading] = useState(false);
  const selection = useRef(0);
  const select = async (file?: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) { message.error('Choose a JPG or PNG image.'); return; }
    if (file.size > 2 * 1024 * 1024) { message.error('The source image must be smaller than 2 MB.'); return; }
    const id = ++selection.current;
    setReading(true);
    const reader = new FileReader();
    reader.onload = () => { if (selection.current === id) { setSource(String(reader.result)); setReading(false); } };
    reader.onerror = () => { if (selection.current === id) { setReading(false); message.error('Unable to read the image.'); } };
    reader.readAsDataURL(file);
  };
  return <div>
    <Space wrap align="center" size={16}>
      <Avatar size={88} src={value || undefined} icon={<UserOutlined />} />
      <Space direction="vertical"><Button icon={<UploadOutlined />} disabled={disabled} loading={reading} onClick={() => input.current?.click()}>Choose & adjust avatar</Button>{value && <><Button disabled={disabled} onClick={() => setSource(value)}>Adjust current avatar</Button><Button danger type="text" icon={<DeleteOutlined />} disabled={disabled} onClick={() => onChange?.('')}>Remove avatar</Button></>}</Space>
    </Space>
    <Typography.Paragraph type="secondary" style={{ marginTop: 10, marginBottom: 0 }}>JPG or PNG, up to 2 MB. Saved as a square 256 × 256 avatar.</Typography.Paragraph>
    <input ref={input} type="file" accept="image/jpeg,image/png" aria-label="Choose avatar image" hidden onChange={event => { select(event.target.files?.[0]); event.target.value = ''; }} />
    <ImageCropper src={source} visible={!!source} aspectRatio={1} onCancel={() => setSource('')} onOk={result => { onChange?.(result); setSource(''); }} />
  </div>;
}
