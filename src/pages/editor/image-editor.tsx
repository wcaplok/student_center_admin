import React, { useState } from 'react';
import { Card, Upload, Button, Slider, message, Select, Tabs, Radio, Tooltip } from 'antd';
import {
  PictureOutlined,
  UploadOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
  UndoOutlined,
  DownloadOutlined,
  ScissorOutlined,
  HighlightOutlined,
  CompressOutlined,
  BorderOuterOutlined
} from '@ant-design/icons';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

// const { TabPane } = Tabs;

// 预设裁剪比例
const CROP_ASPECTS = [
  { label: 'Free Crop', value: undefined },
  { label: '1:1 (Square)', value: 1 },
  { label: '4:3 (Standard)', value: 4/3 },
  { label: '16:9 (Widescreen)', value: 16/9 },
  { label: '3:4 (Portrait)', value: 3/4 },
  { label: '2:3 (ID Photo)', value: 2/3 },
  { label: '9:16 (Mobile)', value: 9/16 },
];

// 滤镜预设
const FILTERS = [
  { label: 'Original', value: 'none' },
  { label: 'Black and White', value: 'grayscale' },
  { label: 'Vintage', value: 'sepia' },
  { label: 'Sharpen', value: 'sharpen' },
  { label: 'Blur', value: 'blur' },
  { label: 'Warm', value: 'warm' },
  { label: 'Cool', value: 'cool' },
];

const ImageEditor: React.FC = () => {
  const [imageUrl, setImageUrl] = useState<string>();
  const [crop, setCrop] = useState<Crop>({
    unit: '%',
    width: 50,
    height: 50,
    x: 25,
    y: 25
  });
  const [scale, setScale] = useState(1);
  const [rotate, setRotate] = useState(0);
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const imageRef = React.useRef<HTMLImageElement>(null);
  const [croppedImage, setCroppedImage] = useState<string>();
  const [aspect, setAspect] = useState<number | undefined>(undefined);
  const [filter, setFilter] = useState('none');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [quality, setQuality] = useState(90);
  const [isCircular, setIsCircular] = useState(false);

  const handleUpload = (file: File) => {
    // 验证文件类型
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('Only image files are supported!');
      return false;
    }

    // 验证文件大小（小于 5MB）
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error('Images must be smaller than 5 MB!');
      return false;
    }

    setImageUrl(URL.createObjectURL(file));
    // 重置编辑状态
    setScale(1);
    setRotate(0);
    setCroppedImage(undefined);
    return false;
  };

  const getCroppedImg = async (
    image: HTMLImageElement,
    pixelCrop: PixelCrop,
    rotation = 0,
    scale = 1
  ): Promise<string> => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('No 2d context');
    }

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width = Math.floor(pixelCrop.width * scaleX);
    canvas.height = Math.floor(pixelCrop.height * scaleY);

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);

    ctx.drawImage(
      image,
      pixelCrop.x * scaleX,
      pixelCrop.y * scaleY,
      pixelCrop.width * scaleX,
      pixelCrop.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height
    );

    ctx.restore();

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          throw new Error('Canvas is empty');
        }
        resolve(URL.createObjectURL(blob));
      }, 'image/jpeg');
    });
  };

  const handleCrop = async () => {
    if (imageRef.current && completedCrop?.width && completedCrop?.height) {
      try {
        const croppedImg = await getCroppedImg(
          imageRef.current,
          completedCrop,
          rotate,
          scale
        );
        setCroppedImage(croppedImg);
        message.success('Image cropped successfully!');
      } catch (e) {
        console.error('Error cropping image:', e);
        message.error('Failed to crop image. Please try again!');
      }
    }
  };

  const handleDownload = () => {
    if (croppedImage) {
      const link = document.createElement('a');
      link.href = croppedImage;
      link.download = 'cropped-image.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleReset = () => {
    setScale(1);
    setRotate(0);
    setCroppedImage(undefined);
    setCrop({
      unit: '%',
      width: 50,
      height: 50,
      x: 25,
      y: 25
    });
  };

  // 获取当前的滤镜样式
  const getFilterStyle = () => {
    let style = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    switch (filter) {
      case 'grayscale':
        style += ' grayscale(100%)';
        break;
      case 'sepia':
        style += ' sepia(100%)';
        break;
      case 'sharpen':
        style += ' contrast(150%) brightness(95%)';
        break;
      case 'blur':
        style += ' blur(2px)';
        break;
      case 'warm':
        style += ' sepia(30%)';
        break;
      case 'cool':
        style += ' hue-rotate(180deg)';
        break;
    }
    return style;
  };

  // Define tabs items configuration
  const tabItems = [
    {
      key: 'crop',
      label: <Tooltip title="Crop"><ScissorOutlined /></Tooltip>,
      children: (
        <div className="flex flex-col gap-3">
          <Select
            placeholder="Aspect Ratio"
            options={CROP_ASPECTS}
            value={aspect}
            onChange={setAspect}
          />
          {aspect === 1 && (
            <Radio.Group
              value={isCircular}
              onChange={e => setIsCircular(e.target.value)}
            >
              <Radio value={false}>Rectangle</Radio>
              <Radio value={true}>Circle</Radio>
            </Radio.Group>
          )}
        </div>
      )
    },
    {
      key: 'adjust',
      label: <Tooltip title="Adjust"><HighlightOutlined /></Tooltip>,
      children: (
        <div className="flex flex-col gap-3">
          <div>
            <div className="mb-1 text-sm">Brightness</div>
            <Slider
              min={0}
              max={200}
              value={brightness}
              onChange={setBrightness}
            />
          </div>
          <div>
            <div className="mb-1 text-sm">Contrast</div>
            <Slider
              min={0}
              max={200}
              value={contrast}
              onChange={setContrast}
            />
          </div>
          <div>
            <div className="mb-1 text-sm">Saturation</div>
            <Slider
              min={0}
              max={200}
              value={saturation}
              onChange={setSaturation}
            />
          </div>
        </div>
      )
    },
    {
      key: 'filter',
      label: <Tooltip title="Filters"><BorderOuterOutlined /></Tooltip>,
      children: (
        <Radio.Group
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="flex flex-col gap-2"
        >
          {FILTERS.map(f => (
            <Radio key={f.value} value={f.value}>
              {f.label}
            </Radio>
          ))}
        </Radio.Group>
      )
    },
    {
      key: 'export',
      label: <Tooltip title="Export"><CompressOutlined /></Tooltip>,
      children: (
        <div className="flex flex-col gap-3">
          <div>
            <div className="mb-1 text-sm">Quality</div>
            <Slider
              min={10}
              max={100}
              value={quality}
              onChange={setQuality}
              marks={{
                10: 'Low',
                50: 'Medium',
                100: 'High'
              }}
            />
          </div>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleDownload}
          >
            Download
          </Button>
        </div>
      )
    }
  ];

  return (
    <div >
      <Card title="Image Editor" className="shadow-md">
        <div className="flex gap-6">
          {/* 左侧工具面板 */}
          <div className="w-64 flex flex-col gap-4 border-r pr-4">
            <Upload
              accept="image/*"
              showUploadList={false}
              beforeUpload={handleUpload}
            >
              <Button icon={<UploadOutlined />} block>
                Select Image
              </Button>
            </Upload>

            {imageUrl && (
              <Tabs defaultActiveKey="crop" items={tabItems} />
            )}
          </div>

          {/* 中间编辑区域 */}
          <div className="flex-1 flex flex-col">
            <div className="h-[600px] flex gap-6">
              {/* 编辑区域 - 固定大小 */}
              <div className="flex-1 flex flex-col">
                <div className="text-gray-500 mb-2">Editing Area</div>
                <div className="flex-1 border rounded-lg bg-gray-50 overflow-hidden">
                  <div className="w-full h-full flex items-center justify-center relative">
                    {imageUrl ? (
                      <ReactCrop
                        crop={crop}
                        onChange={(_, percentCrop) => setCrop(percentCrop)}
                        onComplete={(c) => setCompletedCrop(c)}
                        aspect={aspect}
                        circularCrop={isCircular}
                        className="w-full h-full flex items-center justify-center"
                      >
                        <img
                          ref={imageRef}
                          src={imageUrl}
                          alt="Edit"
                          className="max-w-full max-h-full object-contain"
                          style={{
                            transform: `scale(${scale}) rotate(${rotate}deg)`,
                            filter: getFilterStyle(),
                          }}
                        />
                      </ReactCrop>
                    ) : (
                      <div className="text-gray-400 flex flex-col items-center">
                        <PictureOutlined style={{ fontSize: '48px' }} />
                        <span>Please select an image</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 实时预览区域 - 固定大小 */}
              <div className="w-80 flex flex-col">
                <div className="text-gray-500 mb-2">Live Preview</div>
                <div className="flex-1 border rounded-lg bg-gray-50 overflow-hidden">
                  <div className="w-full h-full flex items-center justify-center">
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className="max-w-full max-h-full object-contain"
                        style={{
                          transform: `scale(${scale}) rotate(${rotate}deg)`,
                          filter: getFilterStyle(),
                        }}
                      />
                    )}
                  </div>
                </div>
                {croppedImage && (
                  <>
                    <div className="text-gray-500 mt-4 mb-2">Crop Result</div>
                    <div className="h-48 border rounded-lg bg-gray-50 overflow-hidden">
                      <div className="w-full h-full flex items-center justify-center">
                        <img
                          src={croppedImage}
                          alt="Crop Result"
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 底部工具栏 */}
            {imageUrl && (
              <div className="mt-4 pt-4 border-t flex items-center gap-4">
                <div className="flex-1 flex items-center gap-4">
                  <Button
                    icon={<RotateLeftOutlined />}
                    onClick={() => setRotate(r => r - 90)}
                  />
                  <Slider
                    className="flex-1"
                    min={0}
                    max={360}
                    value={rotate}
                    onChange={setRotate}
                    tooltip={{ formatter: value => `${value}°` }}
                  />
                  <Button
                    icon={<RotateRightOutlined />}
                    onClick={() => setRotate(r => r + 90)}
                  />
                </div>
                <div className="w-px h-6 bg-gray-200" />
                <Button
                  icon={<UndoOutlined />}
                  onClick={handleReset}
                >
                  Reset
                </Button>
                <Button
                  type="primary"
                  onClick={handleCrop}
                >
                  Apply Changes
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ImageEditor;

export const routeConfig = {
  title: 'route.editor.image',
  icon: <PictureOutlined />,
  layout: true,

};