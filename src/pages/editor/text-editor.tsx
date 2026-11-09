import React, { useState } from 'react'
import { Card } from 'antd'
import RichTextEditor from '@/components/RichTextEditor'
import { FileTextOutlined } from '@ant-design/icons'

const EditorPage: React.FC = () => {
  const [content, setContent] = useState('<p>Initial content...</p>')

  const handleImageUpload = async (file: File): Promise<string> => {
    // 这里实现图片上传逻辑
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onloadend = () => {
        resolve(reader.result as string)
      }
    })
  }

  return (
    <div>
      <Card title="Rich Text Editor" className="shadow-md">
        <RichTextEditor
          value={content}
          mode={'default'}
          onChange={setContent}
          height={500}
          onImageUpload={handleImageUpload}
          maxLength={50000}
          placeholder="Start editing..."
        />

        <div className="mt-8">
          <h3 className="text-lg font-medium mb-4">Content preview:</h3>
          <div
            className="prose max-w-none p-4 border border-gray-200 rounded-md bg-gray-50"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </div>
      </Card>
    </div>
  )
}

export default EditorPage

export const routeConfig = {
  title: 'route.editor.rich',
  icon: <FileTextOutlined />,
  layout: true,

}