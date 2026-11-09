import React, { useEffect, useRef, useState } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop, type Crop } from 'react-image-crop';
import { Alert, App, Button, Modal, Slider, Space, Typography } from 'antd';
import 'react-image-crop/dist/ReactCrop.css';

interface ImageCropperProps {
  src?: string;
  visible: boolean;
  aspectRatio?: number;
  onCancel: () => void;
  onOk: (croppedImage: string) => void;
}

// Crop the same transformed bitmap shown in the preview. In the original demo,
// zoom affected only CSS and rotation was applied after cropping, so the saved
// result could differ from what the user selected.
export default function ImageCropper({ src, visible, aspectRatio = 1, onCancel, onOk }: ImageCropperProps) {
  const { message } = App.useApp();
  const [crop, setCrop] = useState<Crop>();
  const [scale, setScale] = useState(1);
  const [rotate, setRotate] = useState(0);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const sourceRef = useRef<HTMLImageElement | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    sourceRef.current = null; setPreview(''); setCrop(undefined); setScale(1); setRotate(0); setError('');
    if (!src || !visible) return;
    let disposed = false;
    const image = new Image();
    image.onload = () => {
      if (disposed) return;
      if (image.naturalWidth * image.naturalHeight > 25000000) { setError('Choose an image smaller than 25 megapixels.'); return; }
      sourceRef.current = image; setPreview(src);
    };
    image.onerror = () => { if (!disposed) setError('This image could not be opened. Choose a valid JPG or PNG file.'); };
    image.src = src;
    return () => { disposed = true; image.onload = null; image.onerror = null; };
  }, [src, visible]);
  useEffect(() => {
    const image = sourceRef.current;
    if (!image || !visible) return;
    try {
      // Bound the editable bitmap to 1024 px before applying transforms.
      const ratio = Math.min(1, 1024 / Math.max(image.naturalWidth, image.naturalHeight));
      const width = image.naturalWidth * ratio, height = image.naturalHeight * ratio;
      const radians = rotate * Math.PI / 180;
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(Math.abs(width * Math.cos(radians)) + Math.abs(height * Math.sin(radians)));
      canvas.height = Math.ceil(Math.abs(width * Math.sin(radians)) + Math.abs(height * Math.cos(radians)));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Image editing is unavailable in this browser.');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.translate(canvas.width / 2, canvas.height / 2); ctx.rotate(radians); ctx.scale(scale, scale);
      ctx.drawImage(image, -width / 2, -height / 2, width, height);
      setPreview(canvas.toDataURL('image/jpeg', 0.95));
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to adjust this image.'); }
  }, [scale, rotate, visible]);
  const complete = () => {
    const image = imageRef.current;
    if (!image || !crop?.width || !crop.height || processing) return;
    setProcessing(true);
    try {
      const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Image editing is unavailable in this browser.');
      const factorX = crop.unit === '%' ? image.naturalWidth / 100 : image.naturalWidth / image.width;
      const factorY = crop.unit === '%' ? image.naturalHeight / 100 : image.naturalHeight / image.height;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 256, 256);
      ctx.drawImage(image, crop.x * factorX, crop.y * factorY, crop.width * factorX, crop.height * factorY, 0, 0, 256, 256);
      onOk(canvas.toDataURL('image/jpeg', 0.88));
    } catch (error) { message.error(error instanceof Error ? error.message : 'Unable to crop image.'); }
    finally { setProcessing(false); }
  };
  return <Modal title="Adjust avatar" open={visible} onCancel={onCancel} width={640} destroyOnClose footer={<Space><Button onClick={onCancel}>Cancel</Button><Button onClick={() => { setScale(1); setRotate(0); }} disabled={!preview}>Reset</Button><Button type="primary" onClick={complete} disabled={!!error || !crop?.width || !preview} loading={processing}>Use avatar</Button></Space>}>
    <Typography.Paragraph type="secondary">Drag the square to frame your face. Zoom or rotate the image before applying it.</Typography.Paragraph>
    {error && <Alert type="error" message={error} showIcon />}
    <div style={{ textAlign: 'center', maxHeight: 400, overflow: 'auto', marginBottom: 16 }}>
      {preview && !error && <ReactCrop crop={crop} onChange={(_, percentCrop) => setCrop(percentCrop)} aspect={aspectRatio} circularCrop keepSelection><img ref={imageRef} src={preview} alt="Avatar crop preview" onLoad={e => setCrop(centerCrop(makeAspectCrop({ unit: '%', width: 80 }, aspectRatio, e.currentTarget.width, e.currentTarget.height), e.currentTarget.width, e.currentTarget.height))} style={{ display: 'block', maxWidth: '100%', maxHeight: 380, width: 'auto', margin: 'auto' }} /></ReactCrop>}
    </div>
    <Typography.Text>Zoom</Typography.Text><Slider aria-label="Avatar zoom" min={1} max={3} step={0.05} value={scale} onChange={setScale} disabled={!preview || !!error} tooltip={{ formatter: value => `${value}×` }} />
    <Typography.Text>Rotate</Typography.Text><Slider aria-label="Avatar rotation" min={-180} max={180} step={1} value={rotate} onChange={setRotate} disabled={!preview || !!error} tooltip={{ formatter: value => `${value}°` }} />
  </Modal>;
}
